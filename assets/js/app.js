import {
  db,
  auth,
  collection,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  deleteDoc,
  onAuthStateChanged
} from "./firebase-config.js";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=500&q=80";

const productGrid = document.getElementById("productGrid");
const collegeFilter = document.getElementById("collegeFilter");
const itemCount = document.getElementById("itemCount");

let currentUser = null;

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

function createProductCard(item, docId) {
  const isFree = item.isFree || Number(item.price) === 0;
  const title = escapeHtml(item.title || "Untitled Item");
  const college = escapeHtml(item.college || "BEU Campus");
  const condition = escapeHtml(item.condition || "Used");
  const description = escapeHtml(item.description || "Campus handover available.");
  const sellerName = escapeHtml(item.sellerName || "Student");
  const imageUrl = item.imageUrl || DEFAULT_IMAGE;

  const isOwner = currentUser && item.sellerUid && currentUser.uid === item.sellerUid;

  const waMessage = `Hi ${item.sellerName || ""}, maine BEU Shop par aapka item '${item.title || ""}' dekha. Kya yeh available hai?`;
  const waLink = `https://wa.me/91${item.sellerWhatsApp}?text=${encodeURIComponent(waMessage)}`;

  const card = document.createElement("div");
  card.className = "bg-white rounded-lg p-4 flex flex-col justify-between";

  card.innerHTML = `
    <div>
      <div class="relative w-full h-44 rounded-md overflow-hidden bg-slate-100 mb-3">
        <img
          src="${imageUrl}"
          alt="${title}"
          onerror="this.onerror=null;this.src='${DEFAULT_IMAGE}';"
          class="w-full h-full object-cover"
        >
        <span class="absolute top-2 left-2 ${isFree ? "bg-emerald-700" : "bg-slate-900"} text-white text-xs font-semibold px-2 py-0.5 rounded">
          ${isFree ? "FREE" : "₹" + escapeHtml(item.price)}
        </span>
        <span class="absolute top-2 right-2 bg-white text-slate-700 text-[10px] font-medium px-2 py-0.5 rounded border border-slate-200">
          ${condition}
        </span>
      </div>

      <h3 class="font-semibold text-slate-900 text-base line-clamp-1">${title}</h3>

      <p class="text-xs text-slate-500 flex items-center gap-1 mt-1">
        <i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>
        <span class="line-clamp-1">${college}</span>
      </p>

      <p class="text-xs text-slate-600 mt-2 line-clamp-2">${description}</p>
    </div>

    <div class="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between gap-2">
      <div class="min-w-0">
        <span class="block text-[10px] text-slate-400">Seller</span>
        <span class="text-xs font-medium text-slate-800 truncate block">${sellerName}</span>
      </div>

      <div class="flex items-center gap-1.5 shrink-0">
        ${
          isOwner
            ? `<button
                type="button"
                data-delete-id="${docId}"
                class="delete-btn inline-flex items-center gap-1 text-xs font-medium bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 px-2.5 py-1.5 rounded-md transition-colors"
              >
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                Delete
              </button>`
            : `<a
                href="${waLink}"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 px-3 py-1.5 rounded-md transition-colors"
              >
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                WhatsApp
              </a>`
        }
      </div>
    </div>
  `;

  if (isOwner) {
    const deleteBtn = card.querySelector(".delete-btn");
    deleteBtn.addEventListener("click", async () => {
      const confirmed = confirm(`"${item.title || "Is item"}" ko delete karna hai?`);
      if (!confirmed) return;

      deleteBtn.disabled = true;
      deleteBtn.textContent = "Deleting...";

      try {
        await deleteDoc(doc(db, "products", docId));
        loadItems(collegeFilter ? collegeFilter.value : "ALL");
      } catch (error) {
        console.error("Delete error:", error);
        alert("Delete nahi ho paya: " + error.message);
        deleteBtn.disabled = false;
        deleteBtn.innerHTML = `<i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Delete`;
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
    });
  }

  return card;
}

async function loadItems(selectedCollege = "ALL") {
  if (!productGrid) return;

  productGrid.innerHTML = `
    <div class="col-span-full py-12 text-center text-slate-400">
      <div class="inline-block animate-spin rounded-full h-7 w-7 border-2 border-emerald-700 border-t-transparent mb-2"></div>
      <p class="text-sm">Items load ho rahe hain...</p>
    </div>
  `;

  try {
    const productsRef = collection(db, "products");
    const q =
      selectedCollege === "ALL"
        ? query(productsRef, orderBy("createdAt", "desc"))
        : query(productsRef, where("college", "==", selectedCollege));

    const snapshot = await getDocs(q);
    productGrid.innerHTML = "";

    if (snapshot.empty) {
      productGrid.innerHTML = `
        <div class="col-span-full py-12 text-center bg-white rounded-lg border border-slate-200 p-6">
          <p class="text-slate-500 text-sm">Is campus mein abhi koi item listed nahi hai.</p>
          <a href="post-item.html" class="inline-block mt-3 text-xs font-medium text-emerald-700 hover:underline">
            Sabse pehle item post karein
          </a>
        </div>
      `;
      if (itemCount) itemCount.textContent = "0 Items";
      return;
    }

    if (itemCount) {
      itemCount.textContent = `${snapshot.size} ${snapshot.size === 1 ? "Item" : "Items"}`;
    }

    snapshot.forEach((docSnap) => {
      productGrid.appendChild(createProductCard(docSnap.data(), docSnap.id));
    });

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  } catch (error) {
    console.error("Error loading products:", error);
    productGrid.innerHTML = `
      <div class="col-span-full py-8 text-center text-red-600 text-sm">
        Items load nahi ho paye. Thodi der baad dubara try karein.
      </div>
    `;
  }
}

if (collegeFilter) {
  collegeFilter.addEventListener("change", (e) => {
    loadItems(e.target.value);
  });
}

// Login status ke hisaab se items load karo taaki owner ko Delete button dikhe
onAuthStateChanged(auth, (user) => {
  currentUser = user;
  loadItems(collegeFilter ? collegeFilter.value : "ALL");
});