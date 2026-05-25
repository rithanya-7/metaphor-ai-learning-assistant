
import { useEffect, useState } from "react"

import { useNavigate } from "react-router-dom"

import axios from "axios"

import "./Dashboard.css"

function Dashboard() {

    const navigate = useNavigate()

    const [file, setFile] = useState(null)

    const [transcript, setTranscript] = useState("")

    const [results, setResults] = useState([])

    const [audioUrl, setAudioUrl] = useState("")

    const [interest, setInterest] = useState("")

    const [loading, setLoading] = useState(false)

    const [history, setHistory] = useState([])

    const [recording, setRecording] =
        useState(false)

    const [mediaRecorder, setMediaRecorder] =
        useState(null)

    // LOAD USER

    useEffect(() => {

        const token = localStorage.getItem(
            "token"
        )

        if (!token) {

            navigate("/")
        }

        const savedInterest =
            localStorage.getItem(
                "interest"
            )

        if (savedInterest) {

            setInterest(savedInterest)
        }

        fetchHistory()

    }, [])

    // FETCH HISTORY

    const fetchHistory = async () => {

        try {

            const token =
                localStorage.getItem(
                    "token"
                )

            const response = await axios.get(

                "http://127.0.0.1:8000/history",

                {
                    headers: {

                        Authorization:
                            `Bearer ${token}`
                    }
                }
            )

            setHistory(response.data)

        } catch (error) {

            console.log(error)
        }
    }

    // PROCESS RESPONSE

    const processResponse = (response) => {

        setTranscript(
            response.data.transcript
        )

        setResults(
            response.data.results
        )

        setAudioUrl(

            `http://127.0.0.1:8000/audio/${response.data.audio}`
        )

        fetchHistory()
    }

    // LOGOUT

    const logout = () => {

        localStorage.removeItem("token")

        localStorage.removeItem("interest")

        navigate("/")
    }

    // NEW SESSION

    const newSession = () => {

        setTranscript("")

        setResults([])

        setAudioUrl("")

        setFile(null)
    }

    // START RECORDING

    const startRecording = async () => {

        try {

            const stream = await navigator
                .mediaDevices
                .getUserMedia({
                    audio: true
                })

            const recorder =
                new MediaRecorder(stream)

            let chunks = []

            recorder.ondataavailable = (
                event
            ) => {

                if (
                    event.data.size > 0
                ) {

                    chunks.push(event.data)
                }
            }

            recorder.onstop = async () => {

                const audioBlob =
                    new Blob(

                        chunks,

                        {
                            type:
                                "audio/webm"
                        }
                    )

                const audioFile =
                    new File(

                        [audioBlob],

                        "recording.webm",

                        {
                            type:
                                "audio/webm"
                        }
                    )

                const formData =
                    new FormData()

                formData.append(
                    "file",
                    audioFile
                )

                try {

                    setLoading(true)

                    const token =
                        localStorage.getItem(
                            "token"
                        )

                    const response =
                        await axios.post(

                            "http://127.0.0.1:8000/transcribe",

                            formData,

                            {
                                headers: {

                                    "Content-Type":
                                        "multipart/form-data",

                                    Authorization:
                                        `Bearer ${token}`
                                }
                            }
                        )

                    processResponse(
                        response
                    )

                } catch (error) {

                    console.log(error)

                    alert(
                        "Processing Failed"
                    )
                }

                setLoading(false)
            }

            recorder.start()

            setMediaRecorder(
                recorder
            )

            setRecording(true)

        } catch (error) {

            console.log(error)

            alert(
                "Microphone permission denied"
            )
        }
    }

    // STOP RECORDING

    const stopRecording = () => {

        mediaRecorder.stop()

        setRecording(false)
    }

    // MANUAL AUDIO UPLOAD

    const uploadAudio = async () => {

        if (!file) {

            alert(
                "Please select audio"
            )

            return
        }

        setLoading(true)

        const formData =
            new FormData()

        formData.append(
            "file",
            file
        )

        try {

            const token =
                localStorage.getItem(
                    "token"
                )

            const response =
                await axios.post(

                    "http://127.0.0.1:8000/transcribe",

                    formData,

                    {
                        headers: {

                            "Content-Type":
                                "multipart/form-data",

                            Authorization:
                                `Bearer ${token}`
                        }
                    }
                )

            processResponse(
                response
            )

        } catch (error) {

            console.log(error)

            alert(
                "Processing Failed"
            )
        }

        setLoading(false)
    }

    return (

        <div className="app-container">

            {/* SIDEBAR */}

            <div className="sidebar">

                <div>

                    <div className="sidebar-title">
                        AI Learning Assistant 🚀
                    </div>

                    <div style={{

                        background:
                            "#1f1f1f",

                        padding:
                            "12px",

                        borderRadius:
                            "12px",

                        marginBottom:
                            "20px",

                        fontSize:
                            "14px"
                    }}>

                        🎯 Interest:
                        <b>
                            {" "}
                            {interest}
                        </b>

                    </div>

                </div>

                {/* NEW SESSION */}

                <button

                    type="button"

                    className="sidebar-btn"

                    onClick={newSession}
                >
                    + New Session
                </button>

                {/* HISTORY */}

                <div style={{
                    marginTop: "20px"
                }}>

                    <div style={{
                        marginBottom:
                            "15px",

                        opacity: 0.7,

                        fontSize:
                            "14px"
                    }}>
                        Recent History
                    </div>

                    {

                        history.map(
                            (
                                item,
                                index
                            ) => (

                                <button

                                    type="button"

                                    key={index}

                                    className="sidebar-btn"
                                >

                                    {

                                        item.transcript
                                        .slice(0, 25)

                                    }...

                                </button>
                            )
                        )
                    }

                </div>

                {/* LOGOUT */}

                <button

                    type="button"

                    className="sidebar-btn"

                    onClick={logout}

                    style={{
                        marginTop:
                            "auto"
                    }}
                >
                    Logout
                </button>

            </div>

            {/* MAIN CHAT */}

            <div className="chat-container">

                <div className="chat-messages">

                    {/* EMPTY */}

                    {

                        !transcript
                        &&
                        !loading && (

                            <div style={{

                                textAlign:
                                    "center",

                                marginTop:
                                    "150px",

                                opacity:
                                    0.8

                            }}>

                                <h1 style={{
                                    fontSize:
                                        "42px"
                                }}>
                                    🎧 Upload Educational Audio
                                </h1>

                                <p>
                                    Learn concepts using AI metaphors
                                </p>

                            </div>
                        )
                    }

                    {/* TRANSCRIPT */}

                    {

                        transcript && (

                            <div className="message user-message">

                                <div className="message-title">
                                    Full Transcript
                                </div>

                                {transcript}

                            </div>
                        )
                    }

                    {/* AI RESULTS */}

                    {

                        results.map(
                            (
                                item,
                                index
                            ) => (

                                <div
                                    key={index}
                                >

                                    <div className="message user-message">

                                        <div className="message-title">
                                            Transcript Chunk
                                        </div>

                                        {item.chunk}

                                    </div>

                                    <div className="message ai-message">

                                        <div className="message-title">
                                            Extracted Concept
                                        </div>

                                        {item.concept}

                                    </div>

                                    <div className="message ai-message">

                                        <div className="message-title">
                                            Personalized AI Metaphor
                                        </div>

                                        {item.analogy}

                                    </div>

                                </div>
                            )
                        )
                    }

                    {/* AUDIO */}

                    {

                        audioUrl && (

                            <div className="message ai-message">

                                <div className="message-title">
                                    🔊 AI Voice Response
                                </div>

                                <audio
                                    controls
                                    autoPlay
                                    src={audioUrl}
                                    style={{
                                        width:
                                            "100%"
                                    }}
                                />

                            </div>
                        )
                    }

                    {/* LOADING */}

                    {

                        loading && (

                            <div className="loading">

                                AI is thinking...

                                <div className="typing">

                                    <div className="dot"></div>

                                    <div className="dot"></div>

                                    <div className="dot"></div>

                                </div>

                            </div>
                        )
                    }

                </div>

                {/* INPUT AREA */}

                <div className="input-area">

                    <input
                        className="file-input"
                        type="file"
                        accept="audio/*"
                        onChange={(e) =>
                            setFile(
                                e.target.files[0]
                            )
                        }
                    />

                    {

                        !recording ? (

                            <button

                                type="button"

                                className="upload-btn"

                                onClick={
                                    startRecording
                                }
                            >
                                🎤 Start Recording
                            </button>

                        ) : (

                            <button

                                type="button"

                                className="upload-btn"

                                onClick={
                                    stopRecording
                                }
                            >
                                ⏹ Stop Recording
                            </button>
                        )
                    }

                    <button

                        type="button"

                        className="upload-btn"

                        onClick={uploadAudio}
                    >
                        Upload Audio
                    </button>

                </div>

            </div>

        </div>
    )
}

export default Dashboard