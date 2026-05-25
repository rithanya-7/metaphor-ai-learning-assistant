from fastapi import (
    FastAPI,
    Depends,
    UploadFile,
    File,
    Header
)

from fastapi.middleware.cors import CORSMiddleware

from fastapi.staticfiles import StaticFiles

from sqlalchemy.orm import Session

from database import engine, SessionLocal

from models import (
    Base,
    User,
    ChatHistory
)

from auth import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)

from analogy import (
    extract_concept,
    generate_analogy
)

from quiz import generate_quiz

from voice import text_to_speech

from datetime import datetime

import whisper

# LOAD WHISPER MODEL

model = whisper.load_model("base")

# CREATE APP

app = FastAPI()

# STATIC AUDIO

app.mount(
    "/audio",
    StaticFiles(directory="."),
    name="audio"
)

# CORS

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# DATABASE

Base.metadata.create_all(bind=engine)

# DB SESSION

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()

# HOME

@app.get("/")

def home():

    return {
        "message": "Backend Running"
    }

# REGISTER

@app.post("/register")

def register(
    email: str,
    password: str,
    interest: str,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:

        return {
            "error": "User already exists"
        }

    hashed_password = hash_password(password)

    user = User(
        email=email,
        password=hashed_password,
        interest=interest
    )

    db.add(user)

    db.commit()

    return {
        "message": "Registered Successfully"
    }

# LOGIN

@app.post("/login")

def login(
    email: str,
    password: str,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:

        return {
            "error": "User not found"
        }

    if not verify_password(
        password,
        user.password
    ):

        return {
            "error": "Wrong password"
        }

    token = create_access_token({
        "sub": user.email
    })

    return {
        "access_token": token,
        "interest": user.interest
    }

# SPLIT LONG TRANSCRIPTS

def split_text(

    text,

    chunk_size=2
):

    sentences = text.split(".")

    chunks = []

    current_chunk = []

    for sentence in sentences:

        sentence = sentence.strip()

        if sentence:

            current_chunk.append(sentence)

        if len(current_chunk) >= chunk_size:

            chunks.append(
                ". ".join(current_chunk)
            )

            current_chunk = []

    if current_chunk:

        chunks.append(
            ". ".join(current_chunk)
        )

    return chunks

# TRANSCRIBE

@app.post("/transcribe")

async def transcribe_audio(

    file: UploadFile = File(...),

    authorization: str = Header(None),

    db: Session = Depends(get_db)
):

    try:

        # TOKEN VALIDATION

        if not authorization:

            return {
                "error": "No authorization token"
            }

        token = authorization.split(" ")[1]

        payload = decode_access_token(token)

        if not payload:

            return {
                "error": "Invalid token"
            }

        email = payload.get("sub")

        # USER

        user = db.query(User).filter(
            User.email == email
        ).first()

        if not user:

            return {
                "error": "User not found"
            }

        # SAVE AUDIO FILE

        with open(file.filename, "wb") as buffer:

            buffer.write(await file.read())

        # WHISPER TRANSCRIPTION

        result = model.transcribe(

            file.filename,

            task="translate"
        )

        transcript = result["text"]

        print("Transcript:", transcript)

        # SPLIT INTO CHUNKS

        chunks = split_text(transcript)

        ai_results = []

        # PROCESS EACH CHUNK

        for chunk in chunks:

            concept = extract_concept(
                chunk
            )

            analogy = generate_analogy(

                concept,

                user.interest
            )

            ai_results.append({

                "chunk": chunk,

                "concept": concept,

                "analogy": analogy
            })

        # COMBINE ANALOGIES

        combined_analogy = " ".join(

            [x["analogy"] for x in ai_results]
        )

        # GENERATE QUIZ

        quiz = generate_quiz(
            transcript
        )

        # TEXT TO SPEECH

        audio_file = text_to_speech(
            combined_analogy
        )

        # SAVE HISTORY

        chat = ChatHistory(

            transcript=transcript,

            analogy=combined_analogy,

            created_at=datetime.now(),

            user_id=user.id
        )

        db.add(chat)

        db.commit()

        return {

            "transcript": transcript,

            "results": ai_results,

            "quiz": quiz,

            "audio": audio_file
        }

    except Exception as e:

        print("TRANSCRIBE ERROR:", e)

        return {
            "error": str(e)
        }

# HISTORY

@app.get("/history")

def get_history(

    authorization: str = Header(None),

    db: Session = Depends(get_db)
):

    try:

        if not authorization:

            return []

        token = authorization.split(" ")[1]

        payload = decode_access_token(token)

        if not payload:

            return []

        email = payload.get("sub")

        user = db.query(User).filter(
            User.email == email
        ).first()

        if not user:

            return []

        chats = db.query(ChatHistory).filter(
            ChatHistory.user_id == user.id
        ).order_by(
            ChatHistory.id.desc()
        ).all()

        return chats

    except Exception as e:

        print("History Error:", e)

        return []