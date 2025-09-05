import Matter from "matter-js";
const { Bodies, Events } = Matter;

const GAME_CONFIG = {
  WORLD_WIDTH: 400,
  WORLD_HEIGHT: 800,
  TABLE_WIDTH: 300,
  TABLE_HEIGHT: 500,
  TABLE_X: 200,
  TABLE_Y: 400,
  NET_Y: 400,
  PLAYER_1_ZONE: { minY: 0, maxY: 400, minX: 0, maxX: 400 },
  PLAYER_2_ZONE: { minY: 400, maxY: 800, minX: 0, maxX: 400 },
  PADDLE_1_START: { x: 200, y: 150 },
  PADDLE_2_START: { x: 200, y: 650 },
  BALL_START: { x: 200, y: 400 },
  PADDLE_SIZE: { width: 100, height: 130 },
  BALL_SIZE: { radius: 10 },
  INITIAL_BALL_VELOCITY: { x: 0, y: 5 },
  MAX_BALL_SPEED: 15,
  MIN_BALL_SPEED: 3,
};

function createGame() {
  const engine = Matter.Engine.create();
  const world = engine.world;

  engine.world.gravity.y = 0;

  const paddle1 = Bodies.rectangle(
    GAME_CONFIG.PADDLE_1_START.x,
    GAME_CONFIG.PADDLE_1_START.y,
    GAME_CONFIG.PADDLE_SIZE.width,
    GAME_CONFIG.PADDLE_SIZE.height,
    {
      isStatic: false,
      inertia: Infinity, // prevents rotation
      friction: 0,
      frictionAir: 0,
      restitution: 1,
      label: "paddle1",
      render: { fillStyle: "green" },
    }
  );

  const paddle2 = Bodies.rectangle(
    GAME_CONFIG.PADDLE_2_START.x,
    GAME_CONFIG.PADDLE_2_START.y,
    GAME_CONFIG.PADDLE_SIZE.width,
    GAME_CONFIG.PADDLE_SIZE.height,
    {
      isStatic: false,
      inertia: Infinity,
      friction: 0,
      frictionAir: 0,
      restitution: 1,
      label: "paddle2",
      fillStyle: "blue",
    }
  );

  const ball = Matter.Bodies.circle(
    GAME_CONFIG.BALL_START.x,
    GAME_CONFIG.BALL_START.y,
    GAME_CONFIG.BALL_SIZE.radius,
    {
      restitution: 0.95,
      friction: 0,
      frictionAir: 0,
      inertia: Infinity,
      label: "ball",
      velocity: { x: 0, y: 0 },
      isSleeping: true,
    }
  );

  Matter.World.add(world, [paddle1, paddle2, ball]);

  Matter.Body.setVelocity(ball, GAME_CONFIG.INITIAL_BALL_VELOCITY);

  const game = {
    engine,
    world,
    paddle1,
    paddle2,
    ball,
    config: GAME_CONFIG,
    lastPaddleHit: null,
    gameStarted: false,
  };

  setupCollisionHandling(game);
  setupBoundaryChecking(game);

  return game;
}

function setupCollisionHandling(game) {
  Events.on(game.engine, "collisionStart", (event) => {
    const pairs = event.pairs;

    pairs.forEach((pair) => {
      const { bodyA, bodyB } = pair;

      if (
        (bodyA.label === "ball" &&
          (bodyB.label === "paddle1" || bodyB.label === "paddle2")) ||
        (bodyB.label === "ball" &&
          (bodyA.label === "paddle1" || bodyA.label === "paddle2"))
      ) {
        const ball = bodyA.label === "ball" ? bodyA : bodyB;
        const paddle = bodyA.label === "ball" ? bodyB : bodyA;
        console.log("ball hit paddle " + paddle.label);

        if (!game.gameStarted) {
          game.gameStarted = true;
          Matter.Body.set(ball, { isSleeping: false });
        }

        handlePaddleBallCollision(game, ball, paddle);
      }
    });
  });
}

function handlePaddleBallCollision(game, ball, paddle) {
  // prevent double hits from the same paddle
  if (game.lastPaddleHit === paddle.label) {
    return;
  }
  game.lastPaddleHit = paddle.label;

  //velocity based on where the ball hit the paddle
  const relativeIntersectX =
    (paddle.position.x - ball.position.x) / (GAME_CONFIG.PADDLE_SIZE.width / 2);

  const bounceAngle = (relativeIntersectX * Math.PI) / 5; // max bounce angle

  const direction = paddle.label === "paddle1" ? 1 : -1;
  const speed = 10;
  let newVelX = Math.sin(bounceAngle) * speed;
  let newVelY = Math.cos(bounceAngle) * speed * direction;

  if (ball.speed < 1) {
    newVelY = direction * speed;
  }

  Matter.Body.setVelocity(ball, { x: newVelX, y: newVelY });

  console.log(
    `Ball hit ${paddle.label}! New velocity: (${newVelX.toFixed(
      2
    )}, ${newVelY.toFixed(2)})`
  );
}

function setupBoundaryChecking(game) {
  Events.on(game.engine, "afterUpdate", () => {
    const ball = game.ball;
    const config = game.config;

    //when ball goes out of bound
    if (ball.position.y < -10 || ball.position.y > config.WORLD_HEIGHT + 10) {
      resetBall(game);
    }

    if (ball.position.x < -10 || ball.position.x > config.WORLD_WIDTH + 10) {
      resetBall(game);
    }
  });
}

function updateGameConfig(screenWidth, screenHeight, game, playerId) {
  if (!game.clientScreens) game.clientScreens = {};
  game.clientScreens[playerId] = { screenWidth, screenHeight };

  console.log(`store client screen for ${playerId}: ${screenWidth}x${screenHeight}`);
  // GAME_CONFIG.TABLE_WIDTH = width * 0.75;
  // GAME_CONFIG.TABLE_HEIGHT = height * 0.75;
  // GAME_CONFIG.TABLE_X = width / 2;
  // GAME_CONFIG.TABLE_Y = height / 2;
  // GAME_CONFIG.NET_Y = height / 2;
  // GAME_CONFIG.PLAYER_1_ZONE = {
  //   minY: 0,
  //   maxY: height / 2,
  //   minX: 0,
  //   maxX: width,
  // };
  // GAME_CONFIG.PLAYER_2_ZONE = {
  //   minY: height / 2,
  //   maxY: height,
  //   minX: 0,
  //   maxX: width,
  // };
  // GAME_CONFIG.PADDLE_1_START = { x: width / 2, y: height * 0.1875 };
  // GAME_CONFIG.PADDLE_2_START = { x: width / 2, y: height * 0.8125 };
  // GAME_CONFIG.BALL_START = {
  //   x: width / 2,
  //   y: height / 2,
  // };

  if (game) {
    Matter.Body.setPosition(game.paddle1, GAME_CONFIG.PADDLE_1_START);
    Matter.Body.setPosition(game.paddle2, GAME_CONFIG.PADDLE_2_START);
    Matter.Body.setPosition(game.ball, GAME_CONFIG.BALL_START);
  }
}

function updatePaddlePosition(game, player, screenX, screenY, playerId) {
  const screen = game.clientScreens?.[playerId];
  if(!screen) return;

  const worldX = (screenX / screen.screenWidth) * GAME_CONFIG.WORLD_WIDTH;
  const worldY = (screenY / screen.screenHeight) * GAME_CONFIG.WORLD_HEIGHT;
  console.log(`Updating paddle ${player} to position (${worldX}, ${worldY})`);
  const paddle = player === 1 ? game.paddle1 : game.paddle2;
  Matter.Body.setPosition(paddle, { x: worldX, y : worldY});
}

function updateGame(game) {
  Matter.Engine.update(game.engine, 1000 / 60);
  Matter.Body.setVelocity(game.paddle1, { x: 0, y: 0 });
  Matter.Body.setVelocity(game.paddle2, { x: 0, y: 0 });
  Matter.Body.setAngularVelocity(game.paddle1, 0);
  Matter.Body.setAngularVelocity(game.paddle2, 0);
}

function getGameState(game) {
  return {
    ball: { x: game.ball.position.x, y: game.ball.position.y },
    paddles: [
      { x: game.paddle1.position.x, y: game.paddle1.position.y },
      { x: game.paddle2.position.x, y: game.paddle2.position.y },
    ],
    board: {
      width: game.config.TABLE_WIDTH,
      height: game.config.TABLE_HEIGHT,
    },
    config:{
      WORLD_WIDTH: game.config.WORLD_WIDTH,
      WORLD_HEIGHT: game.config.WORLD_HEIGHT,
      PADDLE_SIZE: game.config.PADDLE_SIZE,
      BALL_SIZE: game.config.BALL_SIZE,
    },
  };
}

function resetBall(game) {
  const config = game.config;
  Matter.Body.setPosition(game.ball, config.BALL_START);

  // ball starts stationary
  Matter.Body.setVelocity(game.ball, {
    x: 0,
    y: 0,
  });

  Matter.Body.set(game.ball, { isSleeping: true });

  game.lastPaddleHit = null;
  game.gameStarted = false;

  console.log(
    "Ball reset to stationary position" + JSON.stringify(config.BALL_START)
  );
}

export {
  createGame,
  updateGame,
  getGameState,
  updatePaddlePosition,
  updateGameConfig,
  resetBall,
};
