"""Run: python -m unittest discover -s tests   (from the worker/ folder)"""
import unittest

from ssc_worker.textutil import split_mcq, parse_exam


class SplitMcq(unittest.TestCase):
    def test_exam_glued_to_last_option(self):
        r = split_mcq(["The tutor of Alexander, the Great was", "(1) Darius (2) Cyrus", "(3) Socrates (4) Aristotle (SSC Combined",
                       "Graduate Level Prelim Exam. 13.11.2005", "(IInd Sitting)"])
        self.assertEqual([o[1] for o in r.options], ["Darius", "Cyrus", "Socrates", "Aristotle"])
        self.assertTrue(r.exam_raw.startswith("(SSC Combined Graduate Level"))
        self.assertIn("IInd Sitting", r.exam_raw)

    def test_parenthesised_option_is_kept(self):
        r = split_mcq(["Q", "(1) a (2) b", "(3) c (4) Officer (Junior grade)", "(SSC CGL Exam. 2012)"])
        self.assertEqual(r.options[3][1], "Officer (Junior grade)")

    def test_stem_reference_does_not_split(self):
        r = split_mcq(["Which right is under Article 21(1)?", "(1) w (2) x", "(3) y (4) z", "(SSC CHSL Exam. 2015)"])
        self.assertEqual(r.stem, "Which right is under Article 21(1)?")
        self.assertEqual(len(r.options), 4)

    def test_alpha_keys_are_normalised(self):
        r = split_mcq(["Q", "(a) w (b) x", "(c) y (d) z", "(SSC MTS Exam. 2017)"])
        self.assertEqual([o[0] for o in r.options], ["1", "2", "3", "4"])

    def test_missing_options_reported(self):
        r = split_mcq(["Only a stem here"])
        self.assertIn("options-not-found", r.problems)


class ParseExam(unittest.TestCase):
    def test_year_found(self):
        info = parse_exam("(SSC Combined Graduate Level Prelim Exam. 13.11.2005 (IInd Sitting)")
        self.assertEqual(info.year, 2005)


if __name__ == "__main__":
    unittest.main()
