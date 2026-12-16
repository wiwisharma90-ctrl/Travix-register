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

const firstNameInput = document.querySelector('input[name="firstName"]');
const lastNameInput = document.querySelector('input[name="lastName"]');

[firstNameInput, lastNameInput].forEach(input => {
  if (input) {
    input.addEventListener("input", () => {
      const pos = input.selectionStart;
      const lower = input.value.toLowerCase();
      if (input.value !== lower) {
        input.value = lower;
        if (pos !== null) input.setSelectionRange(pos, pos);
      }
    });
  }
});

const emailLocalInput = document.getElementById("emailLocal");
const emailDomainSelect = document.getElementById("emailDomain");
const emailCustomDomainInput = document.getElementById("emailCustomDomain");
const emailPreviewEl = document.getElementById("emailPreview");

function buildEmailAddress() {
  const localPart = (emailLocalInput?.value || "").trim().replace(/\s+/g, "").toLowerCase();
  let domainPart = (emailDomainSelect?.value || "gmail.com").trim().toLowerCase();

  if (emailCustomDomainInput) {
    if (domainPart === "custom") {
      emailCustomDomainInput.style.display = "block";
      domainPart = (emailCustomDomainInput.value || "").trim().replace(/^@+/, "").toLowerCase();
    } else {
      emailCustomDomainInput.style.display = "none";
    }
  }

  const fullEmail = localPart && domainPart ? `${localPart}@${domainPart}` : "";
  if (emailPreviewEl) {
    emailPreviewEl.textContent = fullEmail || "username@gmail.com";
  }
  return fullEmail;
}

[emailLocalInput, emailDomainSelect, emailCustomDomainInput].forEach(el => {
  if (el) {
    el.addEventListener("input", buildEmailAddress);
    el.addEventListener("change", buildEmailAddress);
  }
});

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

    const finalEmail = buildEmailAddress();
    if (!finalEmail || !finalEmail.includes("@")) {
      showMessage("يرجى إدخال اسم مستخدم صحيح للبريد الإلكتروني واختيار النطاق.", "error");
      return;
    }

    if (!data.termsAccepted || !data.dataConsent) {
      showMessage("يجب الموافقة على الشروط وسياسة الخصوصية للمتابعة.", "error");
      return;
    }

    const supabaseUrl = window.TRAVIX_CONFIG?.SUPABASE_URL;
    const supabaseKey = window.TRAVIX_CONFIG?.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes("YOUR_PROJECT_REF") || supabaseKey.includes("YOUR_SUPABASE_ANON_KEY")) {
      showMessage("رابط أو مفتاح Supabase غير مضبوط في config.js.", "error");
      return;
    }

    const submissionPayload = {
      first_name: (data.firstName || "").trim().toLowerCase(),
      last_name: (data.lastName || "").trim().toLowerCase(),
      phone: (data.phone || "").trim(),
      contact_method: data.contactMethod || "",
      email: finalEmail,
      entry_key: data.password || "",
      wilaya: data.wilaya || "",
      address: (data.address || "").trim(),
      id_type: data.idType || "",
      id_number: (data.idNumber || "").trim(),
      snap_experience: data.snapExperience || "",
      business_experience: data.businessExperience || "",
      seller_recruitment: data.sellerRecruitment || "",
      weekly_buyers: data.weeklyBuyers || "",
      ready_to_recruit: data.readyToRecruit || "",
      terms_accepted: true,
      privacy_accepted: true
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "جارٍ إرسال الطلب...";
    }

    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/registration_requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`,
          "Prefer": "return=minimal"
        },
        body: JSON.stringify(submissionPayload)
      });

      if (!response.ok) {
        let details = "";
        try {
          const errText = await response.text();
          if (errText) details = ` - ${errText}`;
        } catch (_) {}
        throw new Error(`Supabase رفض الإدخال (HTTP ${response.status})${details}.`);
      }

      form.reset();
      buildEmailAddress();
      showPage("success");
    } catch (err) {
      console.error(err);
      showMessage(
        `تعذر حفظ الطلب في Supabase. تحقق من الإعدادات والاتصال ثم حاول مجدداً. ${err instanceof Error ? err.message : ""}`,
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
