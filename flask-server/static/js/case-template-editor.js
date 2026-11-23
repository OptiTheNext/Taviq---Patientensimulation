(function () {
    "use strict";

    const form = document.getElementById("case-template-form");
    const templateSelect = document.getElementById("existing-template-select");
    const loadButton = document.getElementById("load-template-button");
    const newButton = document.getElementById("new-template-button");
    const saveButton = document.getElementById("save-template-button");
    const deleteButton = document.getElementById("delete-template-button");
    const libraryStatus = document.getElementById("template-library-status");
    const editorStatus = document.getElementById("template-editor-status");
    const editingTemplateId = document.getElementById("editing-template-id");
    const coverInput = document.getElementById("template-cover-input");
    const coverPreview = document.getElementById("template-cover-preview");
    const coverImage = document.getElementById("template-cover-image");
    const coverRemoveButton = document.getElementById("template-cover-remove");
    let coverImageData = null;
    let coverProcessing = false;
    let coverProcessSequence = 0;

    function translate(message) {
        return window.TaviqI18n?.translateString?.(message) || message;
    }

    function setStatus(element, message, isError) {
        element.textContent = message;
        element.classList.toggle("is-error", Boolean(isError));
    }

    function updateSaveButtonState() {
        const hasDifferentSelection =
            editingTemplateId.value && templateSelect.value !== editingTemplateId.value;
        saveButton.disabled = coverProcessing || Boolean(hasDifferentSelection);
    }

    function renderCoverPreview() {
        if (coverImageData) {
            coverImage.src = coverImageData;
            coverImage.alt = `${translate("Albumfoto für")} ${document.getElementById("template-name").value.trim()}`;
            coverPreview.hidden = false;
        } else {
            coverImage.removeAttribute("src");
            coverPreview.hidden = true;
        }
    }

    function readBlobAsDataUrl(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === "string") {
                    resolve(reader.result);
                } else {
                    reject(new Error(translate("Das Foto konnte nicht verarbeitet werden.")));
                }
            };
            reader.onerror = () => reject(new Error(translate("Das Foto konnte nicht gelesen werden.")));
            reader.readAsDataURL(blob);
        });
    }

    async function compressCoverImage(file) {
        const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
        const allowedExtension = /\.(jpe?g|png|webp)$/i.test(file.name);
        if (!allowedTypes.has(file.type) && !allowedExtension) {
            throw new Error(translate("Bitte wähle ein JPEG-, PNG- oder WebP-Foto aus."));
        }
        if (file.size > 10 * 1024 * 1024) {
            throw new Error(translate("Das Foto darf höchstens 10 MB groß sein."));
        }

        const objectUrl = URL.createObjectURL(file);
        try {
            const image = new Image();
            await new Promise((resolve, reject) => {
                image.onload = resolve;
                image.onerror = () => reject(
                    new Error(translate("Das Foto konnte nicht gelesen werden."))
                );
                image.src = objectUrl;
            });
            if (
                !image.naturalWidth
                || !image.naturalHeight
                || image.naturalWidth > 8192
                || image.naturalHeight > 8192
            ) {
                throw new Error(translate("Die Bildabmessungen werden nicht unterstützt."));
            }

            let maxDimension = 640;
            let quality = 0.82;
            for (let attempt = 0; attempt < 4; attempt += 1) {
                const scale = Math.min(
                    1,
                    maxDimension / Math.max(image.naturalWidth, image.naturalHeight)
                );
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                const context = canvas.getContext("2d", { alpha: false });
                if (!context) {
                    throw new Error(translate("Das Foto konnte nicht verarbeitet werden."));
                }
                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);

                const blob = await new Promise(resolve =>
                    canvas.toBlob(resolve, "image/jpeg", quality)
                );
                if (blob && blob.size <= 900 * 1024) {
                    return readBlobAsDataUrl(blob);
                }
                maxDimension = Math.round(maxDimension * 0.8);
                quality = Math.max(0.55, quality - 0.08);
            }
        } finally {
            URL.revokeObjectURL(objectUrl);
        }

        throw new Error(translate("Das Foto ist nach dem Verkleinern noch zu groß. Bitte wähle ein anderes Bild."));
    }

    async function apiRequest(url, options) {
        const response = await fetch(url, options);
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(result.error || `HTTP ${response.status}`);
        }
        return result;
    }

    function setEditingTemplate(id) {
        editingTemplateId.value = id || "";
        deleteButton.hidden = !id;
        deleteButton.disabled = !id;
        saveButton.textContent = id
            ? translate("Änderungen speichern")
            : translate("Vorlage erstellen");
        updateSaveButtonState();
    }

    function clearForm() {
        coverProcessSequence += 1;
        coverProcessing = false;
        coverImageData = null;
        form.reset();
        coverInput.value = "";
        renderCoverPreview();
        templateSelect.value = "";
        loadButton.disabled = true;
        setEditingTemplate("");
        setStatus(editorStatus, "", false);
        document.getElementById("template-name").focus();
    }

    async function loadTemplateLibrary(selectedId) {
        templateSelect.disabled = true;
        loadButton.disabled = true;
        setStatus(libraryStatus, translate("Fallvorlagen werden geladen …"), false);

        try {
            const result = await apiRequest("/api/case-templates");
            templateSelect.replaceChildren();

            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = translate("Vorlage auswählen");
            templateSelect.appendChild(placeholder);

            result.templates.forEach(template => {
                const option = document.createElement("option");
                option.value = template.id;
                option.textContent = template.name;
                option.setAttribute("data-no-translate", "");
                templateSelect.appendChild(option);
            });

            templateSelect.disabled = result.templates.length === 0;
            if (selectedId && result.templates.some(template => template.id === selectedId)) {
                templateSelect.value = selectedId;
                loadButton.disabled = false;
            }

            const errors = result.errors.map(item => `${item.file}: ${translate(item.error)}`);
            const summary = result.templates.length
                ? `${result.templates.length} ${translate(result.templates.length === 1
                    ? "Fallvorlage verfügbar"
                    : "Fallvorlagen verfügbar")}.`
                : translate("Noch keine gültigen Fallvorlagen vorhanden.");
            setStatus(
                libraryStatus,
                [summary, ...errors].join(" "),
                errors.length > 0
            );
        } catch (error) {
            templateSelect.replaceChildren();
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = translate("Vorlagen konnten nicht geladen werden.");
            templateSelect.appendChild(placeholder);
            setStatus(
                libraryStatus,
                `${translate("Fallvorlagen konnten nicht geladen werden:")} ${translate(error.message)}`,
                true
            );
        }
    }

    function fillForm(template) {
        coverProcessSequence += 1;
        coverProcessing = false;
        coverImageData = template.cover_image || null;
        coverInput.value = "";
        renderCoverPreview();
        const startValues = template.startwerte || {};
        const ecg = template.ekg || {};
        const alarm = template.alarm || {};

        document.getElementById("template-name").value = template.name || "";
        document.getElementById("template-description").value = template.beschreibung || "";
        document.getElementById("template-pulse").value = startValues.puls ?? "";
        document.getElementById("template-respiratory-rate").value = startValues.atemfrequenz ?? "";
        document.getElementById("template-etco2").value = startValues.etco2 ?? "";
        document.getElementById("template-spo2").value = startValues.spo2 ?? "";

        const bloodPressure = String(startValues.blutdruck || "").split("/");
        document.getElementById("template-bp-systolic").value = bloodPressure[0] || "";
        document.getElementById("template-bp-diastolic").value = bloodPressure[1] || "";
        document.getElementById("template-ecg-lead").value = ecg.ableitung ?? "";
        document.getElementById("template-resus-rhythm").value =
            ecg.reanimationsrhythmus || "NONE";

        const selectedPathologies = new Set(ecg.pathologien || []);
        form.querySelectorAll('input[name="pathologie"]').forEach(input => {
            input.checked = selectedPathologies.has(input.value);
        });

        document.getElementById("template-alarm-keyword").value = alarm.stichwort || "";
        document.getElementById("template-alarm-info").value = alarm.kurzinformation || "";
        document.getElementById("template-alarm-address").value = alarm.einsatzadresse || "";
    }

    function formPayload() {
        const name = document.getElementById("template-name").value.trim();
        if (!name) {
            throw new Error(translate("Bitte gib einen Namen für die Vorlage ein."));
        }

        const payload = {
            name,
            beschreibung: document.getElementById("template-description").value.trim()
        };
        const startValues = {};
        const numericFields = [
            ["template-pulse", "puls"],
            ["template-respiratory-rate", "atemfrequenz"],
            ["template-etco2", "etco2"],
            ["template-spo2", "spo2"]
        ];
        numericFields.forEach(([elementId, field]) => {
            const value = document.getElementById(elementId).value;
            if (value !== "") startValues[field] = Number(value);
        });

        const systolic = document.getElementById("template-bp-systolic").value;
        const diastolic = document.getElementById("template-bp-diastolic").value;
        if (Boolean(systolic) !== Boolean(diastolic)) {
            throw new Error(translate("Bitte trage beide Blutdruckwerte ein oder lasse beide Felder leer."));
        }
        if (systolic && diastolic) {
            startValues.blutdruck = `${systolic}/${diastolic}`;
        }
        if (Object.keys(startValues).length) payload.startwerte = startValues;

        const leadCount = document.getElementById("template-ecg-lead").value;
        const rhythm = document.getElementById("template-resus-rhythm").value;
        const pathologies = Array.from(
            form.querySelectorAll('input[name="pathologie"]:checked'),
            input => input.value
        );
        if (leadCount || rhythm !== "NONE" || pathologies.length) {
            payload.ekg = {
                ableitung: leadCount ? Number(leadCount) : undefined,
                pathologien: pathologies,
                reanimationsrhythmus: rhythm
            };
            if (payload.ekg.ableitung === undefined) delete payload.ekg.ableitung;
        }

        const alarm = {
            stichwort: document.getElementById("template-alarm-keyword").value.trim(),
            kurzinformation: document.getElementById("template-alarm-info").value.trim(),
            einsatzadresse: document.getElementById("template-alarm-address").value.trim()
        };
        if (Object.values(alarm).some(Boolean)) payload.alarm = alarm;

        payload.cover_image = coverImageData;
        return payload;
    }

    coverInput.addEventListener("change", async () => {
        const file = coverInput.files[0];
        if (!file) return;

        const requestSequence = ++coverProcessSequence;
        coverProcessing = true;
        updateSaveButtonState();
        setStatus(editorStatus, translate("Foto wird vorbereitet …"), false);
        try {
            const imageData = await compressCoverImage(file);
            if (requestSequence !== coverProcessSequence) return;
            coverImageData = imageData;
            renderCoverPreview();
            setStatus(editorStatus, translate("Albumfoto wurde hinzugefügt."), false);
        } catch (error) {
            if (requestSequence !== coverProcessSequence) return;
            coverInput.value = "";
            setStatus(editorStatus, translate(error.message), true);
        } finally {
            if (requestSequence === coverProcessSequence) {
                coverProcessing = false;
                updateSaveButtonState();
            }
        }
    });

    coverRemoveButton.addEventListener("click", () => {
        coverProcessSequence += 1;
        coverProcessing = false;
        coverImageData = null;
        coverInput.value = "";
        renderCoverPreview();
        updateSaveButtonState();
        setStatus(
            editorStatus,
            translate("Albumfoto entfernt. Speichere die Vorlage, um die Änderung zu übernehmen."),
            false
        );
    });

    templateSelect.addEventListener("change", () => {
        loadButton.disabled = !templateSelect.value;
        const hasDifferentSelection =
            editingTemplateId.value && templateSelect.value !== editingTemplateId.value;
        updateSaveButtonState();
        deleteButton.disabled = Boolean(hasDifferentSelection);
        if (hasDifferentSelection) {
            setStatus(
                editorStatus,
                translate("Lade die ausgewählte Vorlage, bevor du sie speicherst."),
                false
            );
        }
    });

    loadButton.addEventListener("click", async () => {
        const id = templateSelect.value;
        if (!id) return;

        loadButton.disabled = true;
        try {
            const result = await apiRequest(
                `/api/case-templates/${encodeURIComponent(id)}`
            );
            fillForm(result.template);
            setEditingTemplate(id);
            setStatus(editorStatus, translate("Vorlage geladen. Du kannst sie jetzt bearbeiten."), false);
            document.getElementById("template-name").focus();
        } catch (error) {
            setStatus(editorStatus, translate(error.message), true);
        } finally {
            loadButton.disabled = !templateSelect.value;
        }
    });

    newButton.addEventListener("click", clearForm);

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (coverProcessing) return;
        if (!form.reportValidity()) return;

        saveButton.disabled = true;
        setStatus(editorStatus, translate("Vorlage wird gespeichert …"), false);
        try {
            const id = editingTemplateId.value;
            const result = await apiRequest(
                id
                    ? `/api/case-templates/${encodeURIComponent(id)}`
                    : "/api/case-templates",
                {
                    method: id ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formPayload())
                }
            );
            setEditingTemplate(result.template.id);
            await loadTemplateLibrary(result.template.id);
            setStatus(
                editorStatus,
                translate(id ? "Änderungen gespeichert." : "Vorlage erstellt."),
                false
            );
        } catch (error) {
            setStatus(editorStatus, translate(error.message), true);
        } finally {
            updateSaveButtonState();
        }
    });

    deleteButton.addEventListener("click", async () => {
        const id = editingTemplateId.value;
        if (!id) return;
        const name = document.getElementById("template-name").value.trim();
        const confirmation = translate(
            "Vorlage wirklich löschen? Dieser Schritt kann nicht rückgängig gemacht werden."
        );
        if (!window.confirm(`${confirmation}\n\n${name}`)) return;

        deleteButton.disabled = true;
        try {
            await apiRequest(`/api/case-templates/${encodeURIComponent(id)}`, {
                method: "DELETE"
            });
            clearForm();
            await loadTemplateLibrary("");
            setStatus(editorStatus, translate("Vorlage gelöscht."), false);
        } catch (error) {
            setStatus(editorStatus, translate(error.message), true);
        } finally {
            deleteButton.disabled = !editingTemplateId.value;
        }
    });

    loadTemplateLibrary("");
})();
