import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "python"))

from binary_engine import check_binary_answer, make_binary_challenge


class BinaryEngineTests(unittest.TestCase):
    def test_correct_answer(self):
        result = check_binary_answer([1, 0, 1, 1], 11)
        self.assertTrue(result["is_correct"])
        self.assertEqual(result["bits"], "1011")
        self.assertEqual(result["equation"], "8 + 2 + 1 = 11")

    def test_answer_below_target(self):
        result = check_binary_answer([0, 1, 0, 1], 8)
        self.assertEqual(result["total"], 5)
        self.assertEqual(result["difference"], 3)

    def test_all_lights_off(self):
        result = check_binary_answer([0, 0, 0, 0], 4)
        self.assertEqual(result["equation"], "No lights are on yet")

    def test_invalid_bits_are_rejected(self):
        with self.assertRaises(ValueError):
            check_binary_answer([1, 0, 1], 5)

    def test_challenge_range_and_no_immediate_repeat(self):
        for _ in range(50):
            result = make_binary_challenge(previous=7)
            self.assertIn(result, range(1, 16))
            self.assertNotEqual(result, 7)


if __name__ == "__main__":
    unittest.main()
