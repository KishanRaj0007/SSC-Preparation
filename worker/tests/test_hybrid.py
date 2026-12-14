import unittest

from ssc_worker.hybrid import math_density, needs_math_ocr, route_page, text_layer_ok


class HybridRouting(unittest.TestCase):
    def test_text_layer_detection(self):
        good = "Q.12 A train 150 m long passes a pole in 15 seconds. Find its speed in km/h. " * 2
        self.assertTrue(text_layer_ok(good))
        self.assertFalse(text_layer_ok("12"))
        self.assertFalse(text_layer_ok("(cid:12)(cid:13)(cid:14)(cid:15) " * 10))

    def test_routing(self):
        good = "The ratio of the ages of A and B is 3 : 5 and after 6 years it will be 3 : 4. " * 3
        self.assertEqual(route_page(good, 0.1), "text")
        self.assertEqual(route_page("", 0.95), "ocr")
        self.assertEqual(route_page(good, 0.95), "ocr")  # full-page photo with a thin text layer on top

    def test_math_detection(self):
        self.assertGreater(math_density("x² + y² = 25"), 0.25)
        self.assertEqual(math_density("The capital of France is Paris"), 0)
        self.assertTrue(needs_math_ocr("√(a²+b²) = c", 90))
        self.assertFalse(needs_math_ocr("Choose the correct synonym", 40))


if __name__ == "__main__":
    unittest.main()
