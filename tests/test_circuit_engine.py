import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "python"))

from circuit_engine import solve_circuit, validate_mission


class CircuitEngineTests(unittest.TestCase):
    def test_series_requires_both_switches(self):
        open_result = solve_circuit("series", True, False, 0)
        closed_result = solve_circuit("series", True, True, 0)
        self.assertFalse(open_result["is_closed"])
        self.assertEqual(open_result["current_ma"], 0)
        self.assertTrue(closed_result["is_closed"])
        self.assertAlmostEqual(closed_result["current_ma"], 15.0)
        self.assertEqual(closed_result["logic_gate"], "AND")

    def test_parallel_branches_add_current(self):
        one_branch = solve_circuit("parallel", True, False, 0)
        two_branches = solve_circuit("parallel", True, True, 0)
        self.assertAlmostEqual(one_branch["current_ma"], 30.0)
        self.assertAlmostEqual(two_branches["current_ma"], 60.0)
        self.assertEqual(two_branches["logic_gate"], "OR")

    def test_resistance_reduces_brightness(self):
        bright = solve_circuit("parallel", True, False, 0)
        dim = solve_circuit("parallel", True, False, 470)
        self.assertGreater(bright["brightness_one"], dim["brightness_one"])

    def test_independent_mission(self):
        result = solve_circuit("parallel", True, False, 100)
        mission = validate_mission("independent", result)
        self.assertTrue(mission["passed"])

    def test_invalid_topology_is_rejected(self):
        with self.assertRaises(ValueError):
            solve_circuit("triangle", True, True, 0)


if __name__ == "__main__":
    unittest.main()
