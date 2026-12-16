// TRAVIX registration portal — front-end navigation and validation.
(() => {
  const intro = document.getElementById("introScreen");
  if (!intro) return;

  setTimeout(() => {
    intro.classList.add("is-opening");
  }, 950);

  setTimeout(() => {
    intro.classList.add("is-done");
  }, 1750);
})();

const pages = ["welcome", "about", "services", "how", "earnings", "register", "terms", "privacy", "success"];
const nav = document.getElementById("mainNav");
const menuToggle = document.getElementById("menuToggle");
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

function showPage(name, updateHash = true) {
  if (!pages.includes(name)) name = "welcome";
  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("active", p.id === `page-${name}`);
  });
  if (nav) nav.classList.remove("open");
  if (updateHash) history.replaceState(null, "", `#${name}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", e => {
  const trigger = e.target.closest("[data-page]");
  if (trigger) {
    e.preventDefault();
    showPage(trigger.dataset.page);
  }
});

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => nav.classList.toggle("open"));
}

window.addEventListener("hashchange", () => showPage(location.hash.slice(1), false));
showPage(location.hash.slice(1) || "welcome", false);

const wilayas = [
  "أدرار", "الشلف", "الأغواط", "أم البواقي", "باتنة", "بجاية", "بسكرة", "بشار", "البليدة", "البويرة",
  "تمنراست", "تبسة", "تلمسان", "تيارت", "تيزي وزو", "الجزائر", "الجلفة", "جيجل", "سطيف", "سعيدة",
  "سكيكدة", "سيدي بلعباس", "عنابة", "قالمة", "قسنطينة", "المدية", "مستغانم", "المسيلة", "معسكر", "ورقلة",
  "وهران", "البيض", "إليزي", "برج بوعريريج", "بومرداس", "الطارف", "تندوف", "تيسمسيلت", "الوادي", "خنشلة",
  "سوق أهراس", "تيبازة", "ميلة", "عين الدفلى", "النعامة", "عين تموشنت", "غرداية", "غليزان",
  "تيميمون", "برج باجي مختار", "أولاد جلال", "بني عباس", "عين صالح", "عين قزام", "تقرت", "جانت", "المغير", "المنيعة"
];

const wilayaSelect = document.querySelector('select[name="wilaya"]');
if (wilayaSelect) {
  wilayas.forEach(w => {
    const o = document.createElement("option");
    o.value = w;
    o.textContent = w;
    wilayaSelect.appendChild(o);
  });
}

const form = document.getElementById("registrationForm");
const message = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");

if (form) {
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (message) {
      message.className = "form-message";
      message.textContent = "";
    }

    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form).entries());

    if (data.password !== data.confirmPassword) {
      showMessage("كلمتا المرور غير متطابقتين.", "error");
      return;
    }

    if ((data.password || "").length < 8) {
      showMessage("يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.", "error");
      return;
    }

    if (!data.termsAccepted || !data.dataConsent) {
      showMessage("يجب الموافقة على الشروط وسياسة الخصوصية للمتابعة.", "error");
      return;
    }

    const endpoint = window.TRAVIX_CONFIG?.FORMSPREE_URL;
    if (!endpoint || endpoint.includes("YOUR_FORM_ID") || endpoint.includes("PASTE_YOUR")) {
      showMessage("رابط Formspree غير مضبوط في config.js.", "error");
      return;
    }

    const submissionPayload = {
      firstName: (data.firstName || "").trim(),
      lastName: (data.lastName || "").trim(),
      phone: (data.phone || "").trim(),
      contactMethod: data.contactMethod || "",
      email: (data.email || "").trim(),
      password: data.password || "",
      confirmPassword: data.confirmPassword || "",
      wilaya: data.wilaya || "",
      address: (data.address || "").trim(),
      idType: data.idType || "",
      idNumber: (data.idNumber || "").trim(),
      identityProvided: Boolean((data.idNumber || "").trim()),
      snapExperience: data.snapExperience || "",
      businessExperience: data.businessExperience || "",
      sellerRecruitment: data.sellerRecruitment || "",
      weeklyBuyers: data.weeklyBuyers || "",
      readyToRecruit: data.readyToRecruit || "",
      termsAccepted: true,
      privacyAccepted: true,
      submittedAt: new Date().toISOString()
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "جارٍ إرسال الطلب...";
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(submissionPayload)
      });

      if (!response.ok) {
        let details = "";
        try {
          const errJson = await response.json();
          if (errJson?.error) details = ` - ${errJson.error}`;
        } catch (_) {}
        throw new Error(`Formspree رفض الطلب (HTTP ${response.status})${details}.`);
      }

      form.reset();
      showPage("success");
    } catch (err) {
      console.error(err);
      showMessage(
        `تعذر إرسال الطلب إلى Formspree. تحقق من الاتصال وإعداد النموذج ثم حاول مجدداً. ${err instanceof Error ? err.message : ""}`,
        "error"
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'إرسال طلب التسجيل <span>←</span>';
      }
    }
  });
}

function showMessage(text, type) {
  if (!message) return;
  message.textContent = text;
  message.className = `form-message ${type}`;
}
