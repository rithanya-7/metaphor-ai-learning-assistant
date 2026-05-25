id="qq98jl"
from gtts import gTTS

def text_to_speech(text):

    tts = gTTS(

        text=text,

        lang="en"
    )

    output_file = "output.mp3"

    tts.save(output_file)

    return output_file
