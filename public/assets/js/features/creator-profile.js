// Interaksi profil pembuat.

const CREATORS = {
  dira: {
    id: "dira",
    name: "Muhamad Dira Anshori",
    initials: "MD",
    affiliation: "Tim Pengembang JejakTeks · Program Studi Sistem Informasi, Universitas Bakti Tunas Husada Tasikmalaya",
    linkUrl: "https://instagram.com/charlesclsius",
    linkLabel: "instagram.com/charlesclsius"
  },
  rizzqi: {
    id: "rizzqi",
    name: "Rizzqi Maulana Ilhami",
    initials: "RM",
    affiliation: "Tim Pengembang JejakTeks · Program Studi Sistem Informasi, Universitas Bakti Tunas Husada Tasikmalaya",
    linkUrl: "https://rizzqimln.my.id/",
    linkLabel: "rizzqimln.my.id"
  },
  luthfi: {
    id: "luthfi",
    name: "Luthfi Nur Naufal",
    initials: "LN",
    affiliation: "Tim Pengembang JejakTeks · Program Studi Sistem Informasi, Universitas Bakti Tunas Husada Tasikmalaya",
    linkUrl: "https://luthfinurnaufal.vercel.app/",
    linkLabel: "luthfinurnaufal.vercel.app"
  }
};

// Tampilkan foto dari berkas situs; inisial menjadi cadangan bila berkas tidak ada.
function applyAvatar(img, initialsElement, photo, altText, onError) {
  img.onload = () => {
    img.hidden = false;
    initialsElement.hidden = true;
  };
  img.onerror = () => {
    img.hidden = true;
    img.removeAttribute("src");
    delete img.dataset.appliedPhoto;
    initialsElement.hidden = false;
    if (onError) onError();
  };

  if (!photo) {
    img.hidden = true;
    img.removeAttribute("src");
    delete img.dataset.appliedPhoto;
    img.alt = "";
    initialsElement.hidden = false;
    return;
  }

  if (img.dataset.appliedPhoto === photo) return;

  img.dataset.appliedPhoto = photo;
  img.alt = altText;
  img.src = photo;
}

export function initCreatorProfiles() {
  const buttons = Array.from(document.querySelectorAll(".creator-item[data-creator-id]"));
  const panel = document.querySelector("#creator-profile-panel");
  const emptyState = document.querySelector("#profile-empty-state");
  const detailView = document.querySelector("#profile-detail-view");
  const initialsElement = document.querySelector("#profile-initials");
  const photoImage = document.querySelector("#profile-photo-img");
  const nameElement = document.querySelector("#profile-name");
  const affiliationElement = document.querySelector("#profile-affiliation");
  const linkElement = document.querySelector("#profile-link");
  const photoSourceElement = document.querySelector("#profile-photo-source");
  const closeButton = document.querySelector("#profile-close");

  if (!buttons.length || !panel || !emptyState || !detailView) return;

  let activeCreatorId = null;

  function getDefaultPhoto(creatorId) {
    return buttons.find((button) => button.dataset.creatorId === creatorId)?.dataset.photo ?? "";
  }

  function getPhotoPosition(creatorId) {
    return buttons.find((button) => button.dataset.creatorId === creatorId)?.dataset.photoPosition ?? "";
  }

  function syncThumbnails() {
    buttons.forEach((button) => {
      const id = button.dataset.creatorId;
      const creator = CREATORS[id];
      const thumbImg = button.querySelector("[data-thumb-img]");
      const thumbInitials = button.querySelector("[data-thumb-initials]");
      const actionLabel = button.querySelector("[data-item-action]");
      const isSelected = id === activeCreatorId;

      button.setAttribute("aria-pressed", String(isSelected));
      if (actionLabel) {
        actionLabel.textContent = isSelected ? "Sedang dibuka" : "Lihat profil";
      }

      if (!creator || !thumbImg || !thumbInitials) return;

      thumbInitials.textContent = creator.initials;
      applyAvatar(thumbImg, thumbInitials, button.dataset.thumb || button.dataset.photo, "");
    });
  }

  function renderActiveCreator() {
    const creator = activeCreatorId ? CREATORS[activeCreatorId] : null;
    syncThumbnails();

    if (!creator) {
      emptyState.hidden = false;
      detailView.hidden = true;
      return;
    }

    const defaultPhoto = getDefaultPhoto(creator.id);
    emptyState.hidden = true;
    detailView.hidden = false;
    nameElement.textContent = creator.name;
    affiliationElement.textContent = creator.affiliation;
    linkElement.href = creator.linkUrl;
    linkElement.textContent = creator.linkLabel;

    initialsElement.textContent = creator.initials;
    applyAvatar(photoImage, initialsElement, defaultPhoto, defaultPhoto ? `Foto profil ${creator.name}` : "", () => {
      photoSourceElement.textContent = "Berkas foto tidak ditemukan; memakai inisial.";
    });
    photoImage.style.objectPosition = getPhotoPosition(creator.id);
    photoSourceElement.textContent = defaultPhoto ? "Foto bawaan dari berkas situs" : "Placeholder inisial bawaan";
  }

  function triggerDropEntrance() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      detailView.classList.remove("is-entering");
      return;
    }

    detailView.classList.remove("is-entering");
    void detailView.offsetWidth;
    detailView.classList.add("is-entering");
  }

  function selectCreator(creatorId) {
    if (!CREATORS[creatorId]) return;
    activeCreatorId = creatorId;
    renderActiveCreator();
    triggerDropEntrance();
  }

  function closeProfile() {
    const previousId = activeCreatorId;
    activeCreatorId = null;
    renderActiveCreator();

    if (previousId) {
      const targetButton = buttons.find((button) => button.dataset.creatorId === previousId);
      targetButton?.focus();
    }
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      selectCreator(button.dataset.creatorId);
      if (window.matchMedia("(max-width: 900px)").matches) {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        panel.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
      }
    });
  });

  closeButton.addEventListener("click", closeProfile);

  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeCreatorId) {
      closeProfile();
    }
  });

  renderActiveCreator();
}
