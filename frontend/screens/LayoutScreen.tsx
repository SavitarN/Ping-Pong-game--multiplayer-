import { useEffect } from "react"
import { Text } from "react-native"
import io from 'socket.io-client'
const LayoutScreen = () =>{

    useEffect(() => {
        const socket = io('ws://10.10.100.63:8000')
        socket.on("connect", () => {
            console.log('User conncted', socket.id);
        })
    },[])
    return(
        <Text>LAYOUT SCREEN</Text>
    )
}


export default LayoutScreen