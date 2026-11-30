param([string]$XlDir, [string]$OutFile)
$code = @'
using System;
using System.IO;
using System.Xml;
using System.Text;
using System.Collections.Generic;
using System.Globalization;
public static class Agg {
  public static string Run(string dir) {
    var ss = new List<string>();
    using (var r = XmlReader.Create(Path.Combine(dir, "sharedStrings.xml"))) {
      while (r.Read()) {
        if (r.NodeType == XmlNodeType.Element && r.LocalName == "si") {
          var sub = r.ReadSubtree(); var sb = new StringBuilder();
          while (sub.Read()) if (sub.NodeType == XmlNodeType.Text) sb.Append(sub.Value);
          ss.Add(sb.ToString());
        }
      }
    }
    // day -> hour counts ; day -> zone counts ; day -> dwell sum
    var hours = new SortedDictionary<int, int[]>();
    var zones = new Dictionary<int, Dictionary<string,int>>();
    var dwell = new Dictionary<int, double>();
    var dwellN = new Dictionary<int, int>();
    long rows = 0;
    var settings = new XmlReaderSettings(); settings.IgnoreWhitespace = true;
    using (var r = XmlReader.Create(Path.Combine(dir, "worksheets", "sheet1.xml"), settings)) {
      int day = -1; int rowNum = 0;
      while (r.Read()) {
        if (r.NodeType != XmlNodeType.Element) continue;
        if (r.LocalName == "row") { rowNum = int.Parse(r.GetAttribute("r")); day = -1; continue; }
        if (r.LocalName != "c" || rowNum < 2) continue;
        string reff = r.GetAttribute("r"); string t = r.GetAttribute("t");
        char col = reff[0];
        if (col != 'B' && col != 'C' && col != 'G') continue;
        if (r.IsEmptyElement) continue;
        string v = null;
        var sub = r.ReadSubtree();
        while (sub.Read()) if (sub.NodeType == XmlNodeType.Element && sub.LocalName == "v") { v = sub.ReadElementContentAsString(); break; }
        if (v == null) continue;
        if (col == 'B') {
          double d = double.Parse(v, CultureInfo.InvariantCulture);
          day = (int)Math.Floor(d); int h = (int)Math.Floor((d - day) * 24.0 + 1e-9); if (h > 23) h = 23;
          int[] arr; if (!hours.TryGetValue(day, out arr)) { arr = new int[24]; hours[day] = arr; }
          arr[h]++; rows++;
        } else if (col == 'C' && day >= 0) {
          string z = t == "s" ? ss[int.Parse(v)] : v;
          Dictionary<string,int> zd; if (!zones.TryGetValue(day, out zd)) { zd = new Dictionary<string,int>(); zones[day] = zd; }
          int c; zd.TryGetValue(z, out c); zd[z] = c + 1;
        } else if (col == 'G' && day >= 0) {
          string s = t == "s" ? ss[int.Parse(v)] : v;
          double dv; if (double.TryParse(s.Replace(',', '.'), NumberStyles.Float, CultureInfo.InvariantCulture, out dv)) {
            double cur; dwell.TryGetValue(day, out cur); dwell[day] = cur + dv;
            int n; dwellN.TryGetValue(day, out n); dwellN[day] = n + 1;
          }
        }
      }
    }
    var o = new StringBuilder();
    o.Append("{\"rows\":" + rows + ",\"days\":[");
    bool first = true;
    var epoch = new DateTime(1899, 12, 30);
    foreach (var kv in hours) {
      if (!first) o.Append(","); first = false;
      int total = 0; foreach (var x in kv.Value) total += x;
      o.Append("{\"date\":\"" + epoch.AddDays(kv.Key).ToString("yyyy-MM-dd") + "\",\"total\":" + total + ",\"hourly\":[" + string.Join(",", kv.Value) + "]");
      double ds; int dn; dwell.TryGetValue(kv.Key, out ds); dwellN.TryGetValue(kv.Key, out dn);
      o.Append(",\"avgDwell\":" + (dn > 0 ? (ds / dn).ToString("0.0", CultureInfo.InvariantCulture) : "0"));
      o.Append(",\"zones\":{");
      Dictionary<string,int> zd; bool zf = true;
      if (zones.TryGetValue(kv.Key, out zd)) foreach (var z in zd) { if (!zf) o.Append(","); zf = false; o.Append("\"" + z.Key.Replace("\"", "'") + "\":" + z.Value); }
      o.Append("}}");
    }
    o.Append("]}");
    return o.ToString();
  }
}
'@
Add-Type -TypeDefinition $code -Language CSharp -ReferencedAssemblies System.Xml
$json = [Agg]::Run($XlDir)
[System.IO.File]::WriteAllText($OutFile, $json, (New-Object System.Text.UTF8Encoding($false)))
"done"
