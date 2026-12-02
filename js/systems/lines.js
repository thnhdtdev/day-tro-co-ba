// Chọn câu thoại: trộn thoại gốc (data/lines.js) với thoại hot trend (data/lines-trend.js).
// Khoảng CONFIG.lines.trendShare số câu lấy từ thoại trend, nếu có câu hợp.
(function () {
  DTC.Lines = {
    // who: danh sách nơi tìm theo thứ tự ưu tiên, ví dụ ['tuan', 'shipper'] (luôn tìm thêm 'chung')
    pick(who, kind, rnd = DTC.util.random) {
      const L = DTC.data.lines, list = [].concat(who);
      const one = a => a[Math.floor(rnd() * a.length)];
      const trend = DTC.data.linesTrend.filter(l => l.kind === kind && (l.who === 'chung' || list.includes(l.who)));
      if (trend.length && rnd() < DTC.CONFIG.lines.trendShare) return one(trend).text;
      for (const w of list) {
        const a = L[w] && L[w][kind];
        if (a && a.length && rnd() < 0.75) return one(a);
      }
      const all = list.flatMap(w => (L[w] && L[w][kind]) || []).concat((L.chung && L.chung[kind]) || []);
      return all.length ? one(all) : null;
    },
  };
})();
