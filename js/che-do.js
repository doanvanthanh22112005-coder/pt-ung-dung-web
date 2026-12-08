/* =========================================================
   che-do.js
   Tệp này được nạp ngay trong <head>, trước khi trình duyệt vẽ trang.
   Nhiệm vụ: đọc chế độ hiển thị đã lưu lần trước (Giấy hoặc Bảng)
   và gắn vào thẻ <html>, nhờ đó trang không bị nháy màu khi mở.
   ========================================================= */

(function () {
  var cheDo = "giay";

  // localStorage có thể bị chặn, ví dụ khi duyệt ẩn danh, nên dùng try...catch
  try {
    var daLuu = localStorage.getItem("che-do");
    if (daLuu === "bang" || daLuu === "giay") {
      cheDo = daLuu;
    }
  } catch (loi) {
    // Không đọc được thì dùng chế độ Giấy
  }

  document.documentElement.setAttribute("data-che-do", cheDo);
})();
