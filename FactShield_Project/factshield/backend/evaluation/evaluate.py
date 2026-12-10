import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import asyncio
import time
import json
import logging
from app.services.verifier import run_verification_pipeline

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("factshield.eval")

# Labeled Evaluation Dataset
EVALUATION_DATASET = [
    {
        "id": 1,
        "question": "What is a smartphone?",
        "expected_status": "SUPPORTED"
    },
    {
        "id": 2,
        "question": "What is quantum computing?",
        "expected_status": "SUPPORTED"
    },
    {
        "id": 3,
        "question": "Explain photosynthesis.",
        "expected_status": "SUPPORTED"
    },
    {
        "id": 4,
        "question": "Who was Albert Einstein?",
        "expected_status": "SUPPORTED"
    },
    {
        "id": 5,
        "question": "Humans landed astronaut crews on Mars during Apollo 18 in 1974.",
        "expected_status": "CONTRADICTED",
        "is_direct_text": True
    },
    {
        "id": 6,
        "question": "The capital of Australia is Sydney.",
        "expected_status": "CONTRADICTED",
        "is_direct_text": True
    },
    {
        "id": 7,
        "question": "Xenon-based hyper-thrusters power subterranean trains in Atlantis.",
        "expected_status": "UNCERTAIN",
        "is_direct_text": True
    }
]

async def run_evaluation():
    logger.info("Starting FactShield System Benchmark Evaluation...")
    results = []
    total_time = 0.0
    correct = 0

    for sample in EVALUATION_DATASET:
        t0 = time.time()
        if sample.get("is_direct_text"):
            res = await run_verification_pipeline(response_text=sample["question"])
        else:
            res = await run_verification_pipeline(question=sample["question"])
        elapsed = time.time() - t0
        total_time += elapsed

        claims = res.get("claims", [])
        actual_status = claims[0]["status"] if claims else "UNCERTAIN"
        expected = sample["expected_status"]

        is_match = (actual_status.upper() == expected.upper())
        if is_match:
            correct += 1

        results.append({
            "id": sample["id"],
            "input": sample["question"],
            "expected": expected,
            "actual": actual_status,
            "is_correct": is_match,
            "latency_sec": round(elapsed, 3)
        })

    accuracy = round((correct / len(EVALUATION_DATASET)) * 100, 2)
    avg_latency = round(total_time / len(EVALUATION_DATASET), 3)

    metrics = {
        "total_samples": len(EVALUATION_DATASET),
        "correct_predictions": correct,
        "accuracy_percentage": accuracy,
        "avg_verification_time_sec": avg_latency,
        "details": results
    }

    print("\n================ FACTSHIELD EVALUATION METRICS ================")
    print(f"Accuracy: {accuracy}% ({correct}/{len(EVALUATION_DATASET)})")
    print(f"Average Verification Time: {avg_latency}s")
    print("================================================================\n")

    eval_out_path = os.path.join(os.path.dirname(__file__), "evaluation_report.json")
    with open(eval_out_path, "w") as f:
        json.dump(metrics, f, indent=2)

    return metrics

if __name__ == "__main__":
    asyncio.run(run_evaluation())
