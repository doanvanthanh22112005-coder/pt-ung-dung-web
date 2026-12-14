/* hieu-ung.js: các hiệu ứng chuyển động của cuốn vở, dùng cho cả năm trang.
   Gồm: nội dung hiện dần khi cuộn tới, thanh báo đã đọc tới đâu, nút lên
   đầu trang, bóng dưới đầu trang, nhãn vở nghiêng theo chuột, số đếm dần
   và cánh phượng rơi ở trang Trường THPT.
   Người chọn "giảm chuyển động" trong hệ điều hành sẽ không thấy các
   hiệu ứng chuyển động, nội dung hiện ngay như bình thường. */

var GIAM_CHUYEN_DONG = !!window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Nội dung hiện dần khi cuộn tới ---------- */

var KHOI_HIEN_DAN = ".phan, .lat-trang";
var MUC_HIEN_DAN = ".dong-thoi-gian > li, .du-an > li, .muc-luc-vo li, " +
  ".bang-ke tbody tr, .bang-thong-tin > div, .phieu, .anh-the";

function khoiTaoHienDan() {
  if (GIAM_CHUYEN_DONG || !("IntersectionObserver" in window)) {
    return;
  }

  var quanSat = new IntersectionObserver(function (cacMuc) {
    cacMuc.forEach(function (muc) {
      if (muc.isIntersecting) {
        muc.target.classList.add("da-hien");
        quanSat.unobserve(muc.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  var cacKhoi = document.querySelectorAll(KHOI_HIEN_DAN);
  cacKhoi.forEach(function (khoi) {
    khoi.classList.add("cho-hien");
    quanSat.observe(khoi);
  });

  // Các mục trong danh sách hiện lần lượt, mục sau trễ hơn mục trước
  var cacMucCon = document.querySelectorAll(MUC_HIEN_DAN);
  cacMucCon.forEach(function (muc) {
    var anhEm = Array.prototype.slice.call(muc.parentNode.children);
    var thuTu = Math.min(anhEm.indexOf(muc), 6);
    muc.style.setProperty("--tre", (thuTu * 0.09) + "s");
    muc.classList.add("cho-hien", "cho-hien--nho");
    quanSat.observe(muc);
  });
}

/* ---------- 2. Thanh báo đã đọc tới đâu ---------- */

function khoiTaoThanhDoc() {
  var thanh = document.createElement("div");
  thanh.className = "thanh-doc";
  thanh.setAttribute("aria-hidden", "true");
  var vach = document.createElement("i");
  thanh.appendChild(vach);
  document.body.appendChild(thanh);

  var dauTrang = document.querySelector(".dau-trang");
  var nutLen = taoNutLenDau();
  var dangCho = false;

  function capNhat() {
    dangCho = false;
    var goc = document.documentElement;
    var caoCuon = goc.scrollHeight - window.innerHeight;
    var daCuon = window.scrollY || goc.scrollTop;
    var tiLe = caoCuon > 0 ? Math.min(daCuon / caoCuon, 1) : 0;

    vach.style.transform = "scaleX(" + tiLe.toFixed(4) + ")";
    if (dauTrang) {
      dauTrang.classList.toggle("da-cuon", daCuon > 8);
    }
    nutLen.classList.toggle("dang-hien", daCuon > 480);
  }

  // Gom nhiều lần cuộn vào một lần vẽ để trang không giật
  window.addEventListener("scroll", function () {
    if (!dangCho) {
      dangCho = true;
      window.requestAnimationFrame(capNhat);
    }
  }, { passive: true });
  window.addEventListener("resize", capNhat);
  capNhat();
}

/* ---------- 3. Nút lên đầu trang ---------- */

function taoNutLenDau() {
  var nut = document.createElement("button");
  nut.type = "button";
  nut.className = "len-dau";
  nut.setAttribute("aria-label", "Lên đầu trang");
  nut.textContent = "↑";
  nut.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: GIAM_CHUYEN_DONG ? "auto" : "smooth"
    });
  });
  document.body.appendChild(nut);
  return nut;
}

/* ---------- 4. Nhãn vở và ảnh thẻ nghiêng theo chuột ---------- */

function khoiTaoNghieng() {
  var coChuot = !!window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (GIAM_CHUYEN_DONG || !coChuot) {
    return;
  }

  var cacThe = document.querySelectorAll(".nhan-vo, .anh-the");
  cacThe.forEach(function (the) {
    var gocBanDau = "";

    the.addEventListener("pointerenter", function () {
      the.style.transform = "";
      gocBanDau = window.getComputedStyle(the).transform;
      if (gocBanDau === "none") {
        gocBanDau = "";
      }
    });

    the.addEventListener("pointermove", function (suKien) {
      var khung = the.getBoundingClientRect();
      var x = (suKien.clientX - khung.left) / khung.width - 0.5;
      var y = (suKien.clientY - khung.top) / khung.height - 0.5;
      the.style.transform = "perspective(900px) " +
        "rotateX(" + (-y * 7).toFixed(2) + "deg) " +
        "rotateY(" + (x * 9).toFixed(2) + "deg) " + gocBanDau;
    });

    the.addEventListener("pointerleave", function () {
      the.style.transform = "";
    });
  });
}

/* ---------- 5. Số đếm dần từ 0 ---------- */

function khoiTaoDemSo() {
  if (GIAM_CHUYEN_DONG || !("IntersectionObserver" in window)) {
    return;
  }

  var cacSo = document.querySelectorAll("[data-so-nam]");
  var quanSat = new IntersectionObserver(function (cacMuc) {
    cacMuc.forEach(function (muc) {
      if (muc.isIntersecting) {
        quanSat.unobserve(muc.target);
        demToi(muc.target, parseInt(muc.target.textContent, 10));
      }
    });
  }, { threshold: 0.6 });

  cacSo.forEach(function (so) {
    quanSat.observe(so);
  });
}

function demToi(the, dich) {
  if (isNaN(dich) || dich <= 0) {
    return;
  }
  var batDau = null;
  var THOI_GIAN = 900;

  function buoc(luc) {
    if (batDau === null) {
      batDau = luc;
    }
    var tiLe = Math.min((luc - batDau) / THOI_GIAN, 1);
    var muot = 1 - Math.pow(1 - tiLe, 3);
    the.textContent = String(Math.round(dich * muot));
    if (tiLe < 1) {
      window.requestAnimationFrame(buoc);
    }
  }
  window.requestAnimationFrame(buoc);
}

/* ---------- 6. Cánh phượng rơi ở trang Trường THPT ---------- */

var SO_CANH_PHUONG = 12;

function khoiTaoCanhPhuong() {
  if (GIAM_CHUYEN_DONG || !document.querySelector(".bang-lop")) {
    return;
  }

  var khung = document.createElement("div");
  khung.className = "canh-phuong";
  khung.setAttribute("aria-hidden", "true");

  for (var i = 0; i < SO_CANH_PHUONG; i++) {
    var canh = document.createElement("i");
    var co = 9 + Math.random() * 9;
    canh.style.left = (Math.random() * 100).toFixed(1) + "%";
    canh.style.width = co.toFixed(1) + "px";
    canh.style.height = (co * 0.72).toFixed(1) + "px";
    canh.style.animationDuration = (11 + Math.random() * 9).toFixed(1) + "s";
    canh.style.animationDelay = (-Math.random() * 18).toFixed(1) + "s";
    var lech = (Math.random() * 16 - 4).toFixed(1) + "vw";
    canh.style.setProperty("--lech", lech);
    khung.appendChild(canh);
  }
  document.body.appendChild(khung);
}

document.addEventListener("DOMContentLoaded", function () {
  khoiTaoHienDan();
  khoiTaoThanhDoc();
  khoiTaoNghieng();
  khoiTaoDemSo();
  khoiTaoCanhPhuong();
});
