// 1. حالة البيانات وعناصر DOM
let allInitiatives = [];

const searchInput = document.getElementById("searchInput");
const fieldFilter = document.getElementById("fieldFilter");
const initiativesGrid = document.getElementById("initiativesGrid");
const statusMessage = document.getElementById("statusMessage");

const volunteerForm = document.getElementById("volunteerForm");
const formSuccess = document.getElementById("formSuccess");

const loadApiBtn = document.getElementById("loadApiBtn");
const apiStatus = document.getElementById("apiStatus");
const apiList = document.getElementById("apiList");

// 2. تحميل المبادرات من ملف JSON وعرضها ديناميكياً في DOM
async function loadInitiatives() {
  try {
    statusMessage.textContent = "جاري تحميل المبادرات...";
    const response = await fetch("initiatives.json");
    if (!response.ok) {
      throw new Error("تعذر قراءة ملف initiatives.json");
    }
    allInitiatives = await response.json();
    renderInitiatives(allInitiatives);
  } catch (error) {
    statusMessage.textContent = `حدث خطأ أثناء تحميل المبادرات: ${error.message}`;
  }
}

function renderInitiatives(items) {
  initiativesGrid.innerHTML = "";

  if (!Array.isArray(items) || items.length === 0) {
    statusMessage.textContent = "لا توجد مبادرات مطابقة لخيارات البحث أو التصفية.";
    return;
  }

  statusMessage.textContent = `عدد المبادرات المعروضة: ${items.length}`;

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "initiative-card";

    const stateLabel = item.active ? "نشطة" : "مغلقة";

    card.innerHTML = `
      <div class="meta">
        <span>${item.field}</span>
        <span>${item.city} • ${stateLabel}</span>
      </div>
      <h3>${item.title}</h3>
      <p>${item.description}</p>
    `;

    initiativesGrid.appendChild(card);
  });
}

// 3. البحث والتصفية باستخدام الأحداث
function filterInitiatives() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedField = fieldFilter.value;

  const filtered = allInitiatives.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.city.toLowerCase().includes(query);

    const matchesField = selectedField === "all" || item.field === selectedField;

    return matchesSearch && matchesField;
  });

  renderInitiatives(filtered);
}

searchInput.addEventListener("input", filterInitiatives);
fieldFilter.addEventListener("change", filterInitiatives);

// 4. التحقق من نموذج تسجيل المتطوع برسائل خطأ عربية واضحة
function clearErrors() {
  document.getElementById("nameError").textContent = "";
  document.getElementById("emailError").textContent = "";
  document.getElementById("trackError").textContent = "";
  document.getElementById("notesError").textContent = "";
  formSuccess.hidden = true;
  formSuccess.textContent = "";
}

volunteerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const track = document.getElementById("track").value;
  const notes = document.getElementById("notes").value.trim();

  let isValid = true;

  const nameParts = fullName.split(/\s+/).filter(Boolean);
  if (fullName === "") {
    document.getElementById("nameError").textContent = "يرجى إدخال الاسم الثلاثي.";
    isValid = false;
  } else if (nameParts.length < 3) {
    document.getElementById("nameError").textContent = "يرجى كتابة الاسم الثلاثي كاملاً (ثلاث كلمات على الأقل).";
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email === "") {
    document.getElementById("emailError").textContent = "يرجى إدخال البريد الإلكتروني.";
    isValid = false;
  } else if (!emailPattern.test(email)) {
    document.getElementById("emailError").textContent = "صيغة البريد الإلكتروني غير صحيحة.";
    isValid = false;
  }

  if (track === "") {
    document.getElementById("trackError").textContent = "يرجى اختيار المجال التطوعي المفضل.";
    isValid = false;
  }

  if (notes.length < 10) {
    document.getElementById("notesError").textContent = "يرجى كتابة نبذة لا تقل عن 10 أحرف.";
    isValid = false;
  }

  if (isValid) {
    formSuccess.hidden = false;
    formSuccess.textContent = `تم استلام طلب تسجيلك بنجاح يا ${fullName} في مسار "${track}".`;
    volunteerForm.reset();
  }
});

// 5. جلب بيانات من واجهة API عامة باستخدام fetch و async/await
async function fetchExternalResources() {
  apiList.innerHTML = "";
  apiStatus.textContent = "جاري جلب البيانات من واجهة API...";

  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=4");
    if (!response.ok) {
      throw new Error(`رمز الاستجابة: ${response.status}`);
    }

    const posts = await response.json();
    apiStatus.textContent = `تم جلب ${posts.length} عناصر بنجاح عبر API:`;

    posts.forEach((post) => {
      const div = document.createElement("div");
      div.className = "api-item";
      div.innerHTML = `
        <strong>#${post.id} — ${post.title}</strong>
        <p>${post.body}</p>
      `;
      apiList.appendChild(div);
    });
  } catch (error) {
    apiStatus.textContent = `تعذر جلب البيانات من API: ${error.message}`;
  }
}

loadApiBtn.addEventListener("click", fetchExternalResources);

// بدء التحميل عند فتح الصفحة
loadInitiatives();
