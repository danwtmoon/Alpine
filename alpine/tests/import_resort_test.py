import importlib.util
from pathlib import Path
import unittest
spec=importlib.util.spec_from_file_location("import_resort",Path(__file__).parents[1]/"scripts/import-resort.py")
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

class GeometryTests(unittest.TestCase):
    def test_invalid_geometry_is_split_not_joined(self):
        g=[{"lon":6.9,"lat":45.4},{"lon":6.91,"lat":45.4},None,{"lon":6.92,"lat":45.4},{"lon":6.93,"lat":45.4}]
        self.assertEqual(len(m.paths(g)),2)
    def test_distance_real_units(self):
        self.assertAlmostEqual(m.line_length_m([[0,0],[0,0.01]]),1112,delta=3)
    def test_approximate_center(self):
        p,a=m.point_center({"type":"way","geometry":[{"lon":6.9,"lat":45.4},{"lon":6.92,"lat":45.42}]})
        self.assertEqual(p,[6.91,45.41]);self.assertTrue(a)
    def test_reject_incomplete(self):
        with self.assertRaises(ValueError):m.make_pack({"remark":"server timeout"})
    def test_reject_unlicensed(self):
        with self.assertRaises(ValueError):m.make_pack({"elements":[]})

if __name__=="__main__":unittest.main()
