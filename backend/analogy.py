id="msxg7h"
import ollama

# EXTRACT CONCEPT

def extract_concept(text):

    try:

        prompt = f"""

        Extract the main educational topic
        from this text.

        Return only the topic name.

        Text:
        {text}

        """

        response = ollama.chat(

            model="phi3",

            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        concept = response["message"]["content"]

        concept = concept.replace("\n", "")

        return concept.strip()

    except Exception as e:

        print("Concept Error:", e)

        return "Learning"

# GENERATE METAPHOR

def generate_analogy(

    concept,

    interest
):

    try:

        prompt = f"""

        Explain {concept}
        using a metaphor related to {interest}.

        Keep it:
        - short
        - meaningful
        - simple
        - relevant to the concept

        """

        response = ollama.chat(

            model="phi3",

            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        answer = response["message"]["content"]

        answer = answer.replace("\n", " ")

        return answer.strip()

    except Exception as e:

        print("Analogy Error:", e)

        return f"{concept} is easier to understand through {interest}."