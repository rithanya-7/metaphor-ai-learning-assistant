id="5jz82z"
import ollama
import json

def generate_quiz(text):

    try:

        prompt = f"""

        Create 3 simple MCQ quiz questions
        from this educational text.

        Return ONLY valid JSON.

        Format:

        [
          {{
            "question": "...",
            "options": [
              "A",
              "B",
              "C",
              "D"
            ],
            "answer": "correct option"
          }}
        ]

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

        quiz_text = response["message"]["content"]

        # CLEAN JSON

        quiz_text = quiz_text.replace(
            "```json",
            ""
        )

        quiz_text = quiz_text.replace(
            "```",
            ""
        )

        quiz = json.loads(quiz_text)

        return quiz

    except Exception as e:

        print("Quiz Error:", e)

        return []