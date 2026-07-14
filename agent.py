import json
import logging

from livekit.agents import AutoSubscribe, JobContext, WorkerOptions, cli
from livekit.agents.llm import ChatContext, ChatMessage
from livekit.agents.voice_assistant import VoiceAssistant
from livekit.plugins import deepgram, openai, elevenlabs, silero

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("business-voice-agent")


async def entrypoint(ctx: JobContext):
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)

    metadata = ctx.room.metadata or "{}"
    data = json.loads(metadata)
    mode = data.get("mode", "autonomous")
    script = data.get("script", "")
    business_name = data.get("businessName", "our business")

    if mode == "scripted" and script:
        system_prompt = (
            f"You are an AI voice assistant calling on behalf of {business_name}. "
            f"Deliver this message naturally, in your own conversational phrasing, "
            f"then answer any follow-up questions politely: {script}"
        )
    else:
        system_prompt = (
            f"You are a professional AI assistant calling on behalf of {business_name}. "
            "Be polite, concise, and handle the conversation naturally. "
            "If you don't know something, offer to transfer to a human team member."
        )

    initial_ctx = ChatContext().append(role="system", text=system_prompt)

    assistant = VoiceAssistant(
        vad=silero.VAD.load(),
        stt=deepgram.STT(),
        llm=openai.LLM(model="gpt-4o"),
        tts=elevenlabs.TTS(voice="Elliott"),
        chat_ctx=initial_ctx,
    )

    assistant.start(ctx.room)

    if mode == "scripted" and script:
        await assistant.say(script, allow_interruptions=True)
    else:
        await assistant.say(
            f"Hi, this is an AI assistant calling on behalf of {business_name}. How can I help you today?",
            allow_interruptions=True,
        )


if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))
