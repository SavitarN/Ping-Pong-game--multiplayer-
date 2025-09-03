import Matter from "matter-js";
const { Engine, World, Bodies, Body } = Matter;

const GAME_CONFIG = {
  SCREEN_WIDTH: 400,
  SCREEN_HEIGHT: 800,
  TABLE_WIDTH: 300,
  TABLE_HEIGHT: 500,
  TABLE_X: 200,
  TABLE_Y: 400,
  NET_Y: 400,
  PLAYER_1_ZONE: { minY: 0, maxY: 400, minX: 0, maxX: 400 },
  PLAYER_2_ZONE: { minY: 400, maxY: 800, minX: 0, maxX: 400 },
  PADDLE_1_START: {x: 0, y: 0 },
  PADDLE_2_START: { x: 0, y: 0 },
  BALL_START: { x: 200, y: 400 },
  PADDLE_SIZE: { width: 100, height: 130 },
  BALL_SIZE: { radius: 10 },
  INITIAL_BALL_VELOCITY: { x: 3, y: 5 },
};

function createGame() {
  const engine = Matter.Engine.create();
  const world = engine.world;

  const paddle1 = Bodies.rectangle(
    GAME_CONFIG.PADDLE_1_START.x,
    GAME_CONFIG.PADDLE_1_START.y,
    GAME_CONFIG.PADDLE_SIZE.width,
    GAME_CONFIG.PADDLE_SIZE.height,
    { isStatic: true }
  );
  const paddle2 = Bodies.rectangle(
    GAME_CONFIG.PADDLE_2_START.x,
    GAME_CONFIG.PADDLE_2_START.y,
    GAME_CONFIG.PADDLE_SIZE.width,
    GAME_CONFIG.PADDLE_SIZE.height,
    { isStatic: true }
  );

  const board = Bodies.rectangle(
    GAME_CONFIG.TABLE_X,
    GAME_CONFIG.TABLE_Y,
    GAME_CONFIG.TABLE_WIDTH,
    GAME_CONFIG.TABLE_HEIGHT,
    { isStatic: true }
  );

  const ball = Matter.Bodies.circle(
    GAME_CONFIG.BALL_START.x,
    GAME_CONFIG.BALL_START.y,
    GAME_CONFIG.BALL_SIZE.radius,
    {
      restitution: 1,
      friction: 0,
      frictionAir: 0,
      inertia: Infinity,
    }
  );

    const wallTop = Bodies.rectangle(
      GAME_CONFIG.SCREEN_WIDTH / 2,
      -10,
      GAME_CONFIG.SCREEN_WIDTH,
      20,
      { isStatic: true }
    );
    const wallBottom = Bodies.rectangle(
      GAME_CONFIG.SCREEN_WIDTH / 2,
      GAME_CONFIG.SCREEN_HEIGHT + 10,
      GAME_CONFIG.SCREEN_WIDTH,
      20,
      { isStatic: true }
    );
  const wallLeft = Bodies.rectangle(
    -10,
    GAME_CONFIG.SCREEN_HEIGHT / 2,
    20,
    GAME_CONFIG.SCREEN_HEIGHT,
    { isStatic: true }
  );
  const wallRight = Bodies.rectangle(
    GAME_CONFIG.SCREEN_WIDTH + 10,
    GAME_CONFIG.SCREEN_HEIGHT / 2,
    20,
    GAME_CONFIG.SCREEN_HEIGHT,
    { isStatic: true }
  );

  Matter.World.add(world, [paddle1, paddle2, ball, wallLeft, wallRight, wallTop, wallBottom]);
  Matter.Body.setVelocity(ball, GAME_CONFIG.INITIAL_BALL_VELOCITY);

  return {
    engine,
    world,
    paddle1,
    paddle2,
    ball,
    config: GAME_CONFIG,
  };
}

function updateGameConfig(width, height, game) {
  GAME_CONFIG.SCREEN_WIDTH = width;
  GAME_CONFIG.SCREEN_HEIGHT = height;
  GAME_CONFIG.TABLE_WIDTH = width * 0.75;
  GAME_CONFIG.TABLE_HEIGHT = height * 0.75;
  GAME_CONFIG.TABLE_X = width / 2;
  GAME_CONFIG.TABLE_Y = height / 2;
  GAME_CONFIG.NET_Y = height / 2;
  GAME_CONFIG.PLAYER_1_ZONE = {
    minY: 0,
    maxY: height / 2,
    minX: 0,
    maxX: width,
  };
  GAME_CONFIG.PLAYER_2_ZONE = {
    minY: height / 2,
    maxY: height,
    minX: 0,
    maxX: width,
  };
  GAME_CONFIG.PADDLE_1_START = { x: width / 2, y: height * 0.1875 };
  GAME_CONFIG.PADDLE_2_START = { x: width / 2, y: height * 0.8125 };
  GAME_CONFIG.BALL_START = { x: width / 2, y: height / 2 };

  if(game){
    Matter.Body.setPosition(game.paddle1, GAME_CONFIG.PADDLE_1_START);
    Matter.Body.setPosition(game.paddle2, GAME_CONFIG.PADDLE_2_START);
    Matter.Body.setPosition(game.ball, GAME_CONFIG.BALL_START);
  }
}

function updatePaddlePosition(game, player, x, y) {
  const constrainedPos = constrainPaddlePosition(player, x, y);
  const paddle = player === 1 ? game.paddle1 : game.paddle2;
  Matter.Body.setPosition(paddle, constrainedPos);
}

function constrainPaddlePosition(player, x, y) {
  const config = GAME_CONFIG;
  const paddleHalfWidth = config.PADDLE_SIZE.width / 2;
  const paddleHalfHeight = config.PADDLE_SIZE.height / 2;

  x = Math.max(
    paddleHalfWidth,
    Math.min(config.SCREEN_WIDTH - paddleHalfWidth, x)
  );

  if (player === 1) {
    y = Math.max(
      paddleHalfHeight,
      Math.min(config.PLAYER_1_ZONE.maxY - paddleHalfHeight, y)
    );
  } else {
    y = Math.max(
      config.PLAYER_2_ZONE.minY + paddleHalfHeight,
      Math.min(config.SCREEN_HEIGHT - paddleHalfHeight, y)
    );
  }
  return { x, y };
}


function getGameState(game) {
  return {
    ball: { x: game.ball.position.x, y: game.ball.position.y },
    paddles: [
      { x: game.paddle1.position.x, y: game.paddle1.position.y },
      { x: game.paddle2.position.x, y: game.paddle2.position.y },
    ],
    board:{
        width: game.config.TABLE_WIDTH,
        height: game.config.TABLE_HEIGHT,
    },
    config: game.config
  };
}

function resetBall(game) {
    const config = game.config;
    Matter.Body.setPosition(game.ball, config.BALL_START);
    Matter.Body.setVelocity(game.ball, {
        x: config.INITIAL_BALL_VELOCITY.x * (Math.random() > 0.5 ? 1 : -1),
        y: config.INITIAL_BALL_VELOCITY.y * (Math.random() > 0.5 ? 1 : -1)
    });
}


function updateGame(game) {
    Matter.Engine.update(game.engine, 1000 / 60);
//   const now = Date.now();
//   const delta = now - (game.lastUpdate || now);
//   game.lastUpdate = now;
//   Matter.Engine.update(game.engine, delta);

}

export {
  createGame,
  updateGame,
  getGameState,
  updatePaddlePosition,
  updateGameConfig,
};
