from .utils.prompts import build_clone_simulation_prompt
from clone.services.llm_client import run_llm

def simulate_clone_state(profile, change_instruction, model="models/gemini-2.5-flash"):
    prompt = build_clone_simulation_prompt(profile, change_instruction)

    success, text, parsed = run_llm(prompt, model=model)

    if not success:
        return {"error": "Simulation failed", "raw_output": text}
    if not parsed:
        return {"error": "No valid JSON parsed", "raw_output": text}

    return parsed