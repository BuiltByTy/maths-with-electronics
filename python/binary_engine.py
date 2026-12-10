"""Pure Python logic for the Binary Challenge activity."""

from random import SystemRandom


WEIGHTS = (8, 4, 2, 1)
_random = SystemRandom()


def make_binary_challenge(previous=None):
    """Return a target from 1 to 15, avoiding an immediate repeat."""
    choices = [number for number in range(1, 16) if number != previous]
    return _random.choice(choices)


def check_binary_answer(bits, target):
    """Evaluate four bits and return presentation-ready facts as a dictionary."""
    if len(bits) != 4 or any(bit not in (0, 1, False, True) for bit in bits):
        raise ValueError("bits must contain exactly four zero-or-one values")
    if not 0 <= int(target) <= 15:
        raise ValueError("target must be between 0 and 15")

    normalized = tuple(int(bool(bit)) for bit in bits)
    active_values = [weight for weight, bit in zip(WEIGHTS, normalized) if bit]
    total = sum(active_values)
    difference = int(target) - total

    if active_values:
        equation = " + ".join(str(value) for value in active_values) + f" = {total}"
    else:
        equation = "No lights are on yet"

    if difference == 0:
        message = "Brilliant — your lights make the number exactly!"
        tone = "success"
    elif difference > 0:
        message = f"Nearly there. You need {difference} more."
        tone = "near"
    else:
        message = f"Nearly there. Your lights are {abs(difference)} too high."
        tone = "near"

    return {
        "bits": "".join(str(bit) for bit in normalized),
        "total": total,
        "target": int(target),
        "difference": difference,
        "is_correct": difference == 0,
        "equation": equation,
        "message": message,
        "tone": tone,
    }
