import { db, collection, addDoc } from "./firebase-config.js";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=500&q=80";

document.addEventListener("DOMContentLoaded", () => {
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  const collegeDropdown = document.getElementById("college");
  if (typeof beuColleges !== "undefined" && collegeDropdown) {
    beuColleges.forEach((col) => {
      const opt = document.createElement("option");
      opt.value = col;
      opt.textContent = col;
      collegeDropdown.appendChild(opt);
    });
  }
});

const form = document.getElementById("postItemForm");
const submitBtn = document.getElementById("submitBtn");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const college = document.getElementById("college").value;
    const priceVal = document.getElementById("price").value;
    const condition = document.getElementById("condition").value;
    const imageUrl = document.getElementById("imageUrl").value.trim();
    const description = document.getElementById("description").value.trim();
    const sellerName = document.getElementById("sellerName").value.trim();
    const sellerWhatsApp = document.getElementById("sellerWhatsApp").value.trim();

    const price = Number(priceVal) || 0;

    submitBtn.disabled = true;
    submitBtn.textContent = "Posting item...";

    try {
      await addDoc(collection(db, "products"), {
        title,
        college,
        price,
        isFree: price === 0,
        condition,
        imageUrl: imageUrl || DEFAULT_IMAGE,
        description,
        sellerName,
        sellerWhatsApp,
        createdAt: new Date().toISOString()
      });

      alert("Item posted on BEU Shop.");
      window.location.href = "index.html";
    } catch (error) {
      console.error("Firebase error:", error);
      alert("Upload error: " + error.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Post Item on Campus Feed";
    }
  });
}