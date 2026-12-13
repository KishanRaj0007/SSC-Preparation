import unittest
from datetime import date

from ssc_worker.cgl_dataset import english_by_text, map_chapter, parse_date, tidy, PASSAGE_RX


class TidyTest(unittest.TestCase):
    def test_latex_grouping_and_roots(self):
        out, issues = tidy("what is the value of sqrt[3]{{{a³} + {b³} - {c³}}}?")
        self.assertEqual(out, "what is the value of ∛(a³ + b³ - c³)?")
        self.assertEqual(issues, [])
        self.assertEqual(tidy("9{x²} + (1)/({25{x²)}}")[0], "9x² + (1)/(25x²)")

    def test_superscript_span_and_table(self):
        out, _ = tidy('x<span style="top: -0.5em;">3</span> + <table><tr><td>A</td><td>B</td></tr><tr><td>1</td><td>2</td></tr></table>')
        self.assertIn("x³", out)
        self.assertIn("| A | B |", out)
        self.assertIn("| 1 | 2 |", out)

    def test_dollar_escaped_unless_tex(self):
        self.assertEqual(tidy("Value in US $ million")[0], "Value in US \\$ million")
        self.assertEqual(tidy("ratio of $\\triangle$ABE")[0], "ratio of $\\triangle$ABE")

    def test_bold_spacing(self):
        self.assertEqual(tidy('Hence, the correct answer is** "8".**')[0], 'Hence, the correct answer is **"8".**')
        self.assertEqual(tidy("**​**Select the option")[0], "Select the option")

    def test_damage_flagged(self):
        self.assertEqual(tidy("16 (13)/(19)\\% \\frac12")[1], ["maths formatting damaged in source"])


class MappingTest(unittest.TestCase):
    def test_math(self):
        self.assertEqual(map_chapter("MATH", "time-and-work", "x", "Two pipes fill a tank"), "pipes-cisterns")
        self.assertEqual(map_chapter("MATH", "trigonometry", "elevation-depression-heights", ""), "heights-distances")
        self.assertEqual(map_chapter("MATH", "profit-and-loss", "", ""), "profit-loss-discount")

    def test_reasoning(self):
        self.assertEqual(map_chapter("REAS", "logical-reasoning", "syllogism", ""), "syllogism")
        self.assertEqual(map_chapter("REAS", "puzzle-subtypes-not-to-miss", "sign-interchange-equation-solve", ""), "mathematical-operations")

    def test_english(self):
        self.assertEqual(map_chapter("ENG", "grammar", "sentence-conversion", "Select the passive form"), "active-passive-voice")
        self.assertEqual(english_by_text("select the correctly spelt word"), "spelling")
        self.assertTrue(PASSAGE_RX.search("Select the most appropriate option for blank (5)"))
        self.assertIsNone(PASSAGE_RX.search("Rearrange the following sentences to form a meaningful passage"))

    def test_dates(self):
        self.assertEqual(parse_date("3 March 2020"), date(2020, 3, 3))
        self.assertEqual(parse_date("17 Aug 2021"), date(2021, 8, 17))
        self.assertEqual(parse_date("2024-09-09"), date(2024, 9, 9))


if __name__ == "__main__":
    unittest.main()
