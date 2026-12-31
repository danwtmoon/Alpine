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

    def test_invalid_coordinates_and_duplicate_vertices(self):
        for invalid in [None, {}, {"lon":181,"lat":45.4}, {"lon":6.9,"lat":91},
                        {"lon":float("nan"),"lat":45.4}, {"lon":6.9,"lat":float("inf")},
                        {"lon":"6.9","lat":45.4}]:
            with self.subTest(invalid=invalid):
                self.assertIsNone(m.coord(invalid))
                a={"lon":6.9,"lat":45.4}
                b={"lon":6.91,"lat":45.4}
                c={"lon":6.92,"lat":45.4}
                d={"lon":6.93,"lat":45.4}
                self.assertEqual(m.paths([a,a,b,invalid,c,d,d]),
                                 [[[6.9,45.4],[6.91,45.4]],[[6.92,45.4],[6.93,45.4]]])
        self.assertEqual(m.paths([a,a,None,b]),[])

    def test_pack_preserves_disconnected_piste_and_lift_geometry(self):
        a={"lon":6.9,"lat":45.4}
        b={"lon":6.91,"lat":45.4}
        c={"lon":6.92,"lat":45.4}
        d={"lon":6.93,"lat":45.4}
        elements=[]
        for i in range(30):
            elements.append({"type":"way","id":i+1,"tags":{"piste:type":"downhill"},
                             "geometry":[a,b,None,c,d]})
        for i in range(15):
            elements.append({"type":"way","id":101+i,"tags":{"aerialway":"chair_lift"},
                             "geometry":[a,b,None,c,d]})
        for i in range(20):
            elements.append({"type":"node","id":201+i,"tags":{"amenity":"toilets"},**a})
        elements.append({"type":"way","id":999,"tags":{"piste:type":"downhill"},
                         "geometry":[a,a,None,b]})
        pack=m.make_pack({"osm3s":{"timestamp_osm_base":"2026-01-01T00:00:00Z",
                                  "copyright":"ODbL"},"elements":elements})
        self.assertEqual(pack["counts"],{"piste":30,"lift":15,"marker":20})
        expected=[[[6.9,45.4],[6.91,45.4]],[[6.92,45.4],[6.93,45.4]]]
        for feature in pack["geojson"]["features"]:
            if feature["properties"]["kind"] in ("piste","lift"):
                self.assertEqual(feature["geometry"],{"type":"MultiLineString","coordinates":expected})
                self.assertEqual(feature["properties"]["lengthM"],sum(m.line_length_m(line) for line in expected))

if __name__=="__main__":unittest.main()
