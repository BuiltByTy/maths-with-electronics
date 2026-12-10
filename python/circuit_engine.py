"""Small, intentionally transparent circuit model for the Circuit Builder."""

BATTERY_VOLTAGE = 3.0
LAMP_RESISTANCE = 100.0
RESISTANCE_OPTIONS = (0, 47, 100, 220, 470)


def _brightness(lamp_power):
    reference_power = BATTERY_VOLTAGE**2 / LAMP_RESISTANCE
    return round(min(100.0, max(0.0, lamp_power / reference_power * 100.0)), 1)


def solve_circuit(topology, switch_a, switch_b, added_resistance):
    """Solve the educational two-lamp circuit.

    Series: both switches control one loop containing two lamps.
    Parallel: each switch controls its own lamp branch.
    """
    topology = str(topology).lower()
    if topology not in {"series", "parallel"}:
        raise ValueError("topology must be 'series' or 'parallel'")
    if added_resistance not in RESISTANCE_OPTIONS:
        raise ValueError("unsupported resistance value")

    switch_a = bool(switch_a)
    switch_b = bool(switch_b)
    added_resistance = float(added_resistance)

    if topology == "series":
        closed = switch_a and switch_b
        total_resistance = (2 * LAMP_RESISTANCE) + added_resistance
        current = BATTERY_VOLTAGE / total_resistance if closed else 0.0
        lamp_power = current**2 * LAMP_RESISTANCE
        brightness_one = _brightness(lamp_power) if closed else 0.0
        brightness_two = brightness_one
        logic_gate = "AND"
        explanation = "both switches must be on"
        maths = (
            f"I = 3 V ÷ {total_resistance:.0f} Ω = {current * 1000:.1f} mA"
            if closed else "The loop is open, so current is 0 mA."
        )
    else:
        branch_resistance = LAMP_RESISTANCE + added_resistance
        branch_current = BATTERY_VOLTAGE / branch_resistance
        current_a = branch_current if switch_a else 0.0
        current_b = branch_current if switch_b else 0.0
        current = current_a + current_b
        branch_power = branch_current**2 * LAMP_RESISTANCE
        brightness_one = _brightness(branch_power) if switch_a else 0.0
        brightness_two = _brightness(branch_power) if switch_b else 0.0
        closed = switch_a or switch_b
        logic_gate = "OR"
        explanation = "either switch can light its branch"
        active_branches = int(switch_a) + int(switch_b)
        maths = (
            f"{active_branches} branch{'es' if active_branches != 1 else ''} × "
            f"{branch_current * 1000:.1f} mA = {current * 1000:.1f} mA total"
            if closed else "Both branches are open, so current is 0 mA."
        )

    return {
        "topology": topology,
        "is_closed": closed,
        "current_ma": round(current * 1000, 1),
        "brightness_one": round(brightness_one, 1),
        "brightness_two": round(brightness_two, 1),
        "logic_gate": logic_gate,
        "logic_explanation": explanation,
        "maths": maths,
    }


def validate_mission(mission, result):
    """Check a circuit result against one of the guided missions."""
    if mission == "light_one":
        passed = max(result["brightness_one"], result["brightness_two"]) >= 60
        hint = "Close the right switch or switches and keep resistance low."
        success = "Mission complete — that bulb is shining brightly!"
    elif mission == "night_light":
        lit = [value for value in (result["brightness_one"], result["brightness_two"]) if value > 0]
        passed = bool(lit) and all(8 <= value <= 28 for value in lit)
        hint = "Add resistance until a lit bulb is gently glowing between 8% and 28%."
        success = "Mission complete — you made a gentle night light."
    elif mission == "independent":
        one = result["brightness_one"] > 0
        two = result["brightness_two"] > 0
        passed = result["topology"] == "parallel" and one != two
        hint = "Try a parallel circuit with only one switch closed."
        success = "Mission complete — one branch works independently!"
    else:
        raise ValueError("unknown mission")

    return {"passed": passed, "message": success if passed else hint}

def validate_mission_for_circuit(
    mission, topology, switch_a, switch_b, added_resistance
):
    result = solve_circuit(topology, switch_a, switch_b, added_resistance)
    return validate_mission(mission, result)

