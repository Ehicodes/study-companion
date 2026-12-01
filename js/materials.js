"use strict";

// Where the folder pills go, the "+ New folder" button
const folderList = document.querySelector(".folder-pills");
const folderNewBtn = document.querySelector(".materials__new-folder");
const folderModal = document.querySelector("#folder-modal");
const folderForm = document.querySelector("#folder-form");
const folderInput = document.querySelector("#folder-name");
const folderError = document.querySelector("#folder-error");
const folderCancelBtn = document.querySelector("#folder-cancel");
const materialModal = document.querySelector("#material-modal");
const materialForm = document.querySelector("#material-form");
const materialType = document.querySelector("#material-type");
const materialFolder = document.querySelector("#material-folder");
const materialLink = document.querySelector("#material-link");
const materialNote = document.querySelector("#material-note");
const materialError = document.querySelector("#material-error");
const materialCancelBtn = document.querySelector("#material-cancel");
const materialTitle = document.querySelector("#material-title");
const materialAdd = document.querySelector(".material--add");
const materialGrid = document.querySelector('.material-grid')
const addMaterialBtns = document.querySelectorAll(".material__add, .material--add",);
const chips = document.querySelectorAll('.chip')
const searchInput = document.querySelector('.search')
const deleteModal  = document.querySelector('#delete-modal')
const deleteTitle  = document.querySelector('#delete-modal-title')
const deleteCancel = document.querySelector('#delete-cancel')
const deleteForm = document.querySelector('#delete-form')



// The saved list of folder names (an empty list on the first visit)
const folders = load("allFolders", []);

// The saved list of material objects (an empty list on the first visit)
const materials = load("materials", []);

//Lables for material type
const labels = {
  pdf: 'PDF',
  notes: 'Notes',
  slides: 'Slides',
  link: 'Link',
}

//Temp assignment of the id to be deleted
let idToDelete =  null

// Draws ONE folder pill on the page
const generateFolderMarkup = function (folderName) {
  const markup = `
    <li>
      <button class="folder-pill" data-folder="${folderName}">
        ${folderName} <span class="folder-pill__count">0</span>
      </button>
    </li>
  `;
  folderList.insertAdjacentHTML("beforeend", markup);
};

// When "+ New folder" is clicked
folderNewBtn.addEventListener("click", function () {
  folderModal.showModal();
});

// On page load: draw every saved folder once
const renderPill = function () {
  folders.forEach((folderName) => generateFolderMarkup(folderName));
};

// Hide the error message and remove the red styling
const clearFolderError = function () {
  folderError.hidden = true;
  folderError.textContent = "";
  folderInput.removeAttribute("aria-invalid");
};

folderCancelBtn.addEventListener("click", function () {
  folderModal.close();
});

folderForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const newName = folderInput.value;

  // Remove extra spaces once, then use cleanName everywhere below
  const cleanName = newName.trim();

  // Stop if the name is blank
  if (cleanName === "") {
    folderError.textContent = "Folder name cannot be blank";
    folderError.hidden = false;
    folderInput.setAttribute("aria-invalid", "true");
    return;
  }

  // Is there already a folder with this name? (ignoring capital letters)
  const exists = folders.some(
    (folder) => folder.toLowerCase() === cleanName.toLowerCase(),
  );

  if (exists) {
    folderError.textContent = "Folder already exists!";
    folderError.hidden = false;
    folderInput.setAttribute("aria-invalid", "true");
    return;
  }

  folders.push(cleanName); // add it to the list
  save("allFolders", folders); // save the whole list
  generateFolderMarkup(cleanName); // draw only the new pill
  folderModal.close(); //Close modal
});

// Clear the error as soon as the user types
folderInput.addEventListener("input", clearFolderError);

folderModal.addEventListener("close", function () {
  clearFolderError();
  folderInput.value = ""; //Clear input
});

renderPill();

const openMaterialModal = function () {
  materialFolder.textContent = "";

  if (folders.length === 0) {
    const markup = `<option disabled selected> Create a folder first</option>`;
    materialFolder.insertAdjacentHTML("beforeend", markup);
  }

  folders.forEach((folderName) => {
    const markup = `
          <option value="${folderName}">${folderName}</option>
        `;

    materialFolder.insertAdjacentHTML("beforeend", markup);
  });

  materialModal.showModal();
};

const generateMaterialMarkup = function (material) {
  // Only treat it as a link if it really starts with http
  const hasLink = material.link.startsWith("http");

  // A clickable title if there's a link, plain text if not
  const titleHtml = hasLink
    ? `<a href="${material.link}" target="_blank" rel="noopener">${material.title}</a>`
    : material.title;

  // A note preview if there's a note, nothing if not
  const noteHtml = material.note
    ? `<p class="material__note">${material.note}</p>`
    : "";

  const markup = `
    <li class="material">
      <span class="material__type material__type--${material.type}">${labels[material.type]}</span>
      <button type="button" class="material__delete" data-id="${material.id}" aria-label="Delete ${material.title}">×</button>
      <h2 class="material__title">${titleHtml}</h2>
      <p class="material__folder">${material.folder}</p>
      ${noteHtml}
      <p class="material__meta"><span>${material.status}</span><span>${new Date(material.addedAt).toLocaleDateString()}</span></p>
    </li>
  `;

  document.querySelector(".material--add").closest("li").insertAdjacentHTML("beforebegin", markup);
};

addMaterialBtns.forEach((btn) =>
  btn.addEventListener("click", openMaterialModal),
);

materialCancelBtn.addEventListener("click", function () {
  materialModal.close();
});

materialForm.addEventListener("submit", function (e) {
  e.preventDefault();
  clearMaterialError();

  if (folders.length === 0) {
    materialError.textContent = "Create a folder first.";
    materialError.hidden = false;
    return;
  }

  const title =  materialTitle.value.trim()
  const type = materialType.value
  const link = materialLink.value.trim()
  const note = materialNote.value.trim()
  const folder = materialFolder.value


  if(title === '') {
       materialError.textContent = "Please give your material a title";
       materialError.hidden = false;
       materialTitle.setAttribute("aria-invalid", "true");

       return
  }
  
  const material = {
    id: Date.now(),
    title: title,
    type: type,
    folder: folder,
    link: link,
    note: note,
    status: 'to study',  // always this for a new one; no variable needed
    addedAt: Date.now(),
 }

 materials.push(material)

 save('materials', materials)

//  generateMaterialMarkup(material)
 renderMaterials()

 materialModal.close()

});

const clearMaterialError = function () {
  materialError.textContent = "";
  materialError.hidden = true;
  materialTitle.removeAttribute('aria-invalid')
};

materialModal.addEventListener("close", function () {
  materialForm.reset();
  clearMaterialError();
});

materialTitle.addEventListener("input", clearMaterialError);

// State: what the user has chosen so far
let activeFolder = "" // '' means "All folders"
let activeType  = "all"
let searchText = ""

// Rebuild the cards on the page from the saved materials
const renderMaterials = function() {
  // 1. Keep only the materials that match all three choices
  const visible = materials.filter(material => {
    const folderMatch = activeFolder === "" || material.folder === activeFolder
    const typeMatch = activeType === "all" || material.type === activeType
    const searchMatch = material.title.toLowerCase().includes(searchText) || material.note.toLowerCase().includes(searchText)

    return folderMatch && typeMatch && searchMatch
  })


 // 2. Remove the cards on the page now (the dashed add card has no .material on its li)
document.querySelectorAll(".material-grid > li.material").forEach(card => {
  card.remove()
})

// 3. Draw each item that passed conditions
 visible.forEach(material => {
  generateMaterialMarkup(material)
 })

  updateCounts()
}

 // Type chips
 chips.forEach(chip => {
    chip.addEventListener('click', () => {
      activeType = chip.dataset.type

     chips.forEach(function (c) {
          c.classList.remove("chip--active");
    });
    chip.classList.add("chip--active");

    renderMaterials();

    })
 })

// Folder pills (event delegation: one listener on the list)
folderList.addEventListener('click', function(e) {
  const pill = e.target.closest('.folder-pill')
  if (!pill) return

  activeFolder = pill.dataset.folder

  folderList.querySelectorAll("folder-pill").forEach(p => {
    p.classList.remove('folder-pill--acive')
  })

    pill.classList.add('folder-pill--acive')

    renderMaterials()
})

// Search box
searchInput.addEventListener('input', function() {
   searchText = searchInput.value.trim().toLowerCase();
   renderMaterials();
})

//Event listener on the material-grid
materialGrid.addEventListener('click', function(e) {
  const deleteButton = e.target.closest('.material__delete')

  if(!deleteButton)return

  deleteModal.showModal()
  
  idToDelete = +deleteButton.dataset.id

  const selectedMaterial = materials.find(mat => mat.id === idToDelete)

   deleteTitle.textContent =  `Delete "${selectedMaterial.title}"?`
})

deleteCancel.addEventListener('click', function() {
  deleteModal.close()
})

deleteForm.addEventListener('submit', function(e) {
  e.preventDefault()

  const index = materials.findIndex(material => material.id === idToDelete)

  if(index === -1) {
    deleteModal.close()
    return
  } 

  materials.splice(index, 1)

  save('materials', materials)

   deleteModal.close()

   renderMaterials()
})

deleteModal.addEventListener('close', function () {
  idToDelete = null
})

  const updateCounts = function() {
    document.querySelectorAll('.folder-pill').forEach((pill) => {
      const pillFoldername = pill.dataset.folder

      const count =  pillFoldername === '' ? materials.length : materials.filter((material) => material.folder === pillFoldername).length
 
      pill.querySelector('.folder-pill__count').textContent = count
    })
  }


renderMaterials();
