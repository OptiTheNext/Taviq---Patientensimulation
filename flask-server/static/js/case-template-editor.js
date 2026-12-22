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

    function t(key, params = {}) {
        return window.TaviqI18n?.t?.(key, params) ?? key;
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
            coverImage.alt = `${t("caseTemplates.content.albumCoverFor")} ${document.getElementById("template-name").value.trim()}`;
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
                    reject(new Error(t("caseTemplates.errors.thePhotoCouldNotBeProcessed")));
                }
            };
            reader.onerror = () => reject(new Error(t("caseTemplates.errors.thePhotoCouldNotBeRead")));
            reader.readAsDataURL(blob);
        });
    }

    async function compressCoverImage(file) {
        const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
        const allowedExtension = /\.(jpe?g|png|webp)$/i.test(file.name);
        if (!allowedTypes.has(file.type) && !allowedExtension) {
            throw new Error(t("caseTemplates.form.chooseAJpegPngOrWebpPhoto"));
        }
        if (file.size > 10 * 1024 * 1024) {
            throw new Error(t("caseTemplates.content.thePhotoMustBeNoLargerThan10Mb"));
        }

        const objectUrl = URL.createObjectURL(file);
        try {
            const image = new Image();
            await new Promise((resolve, reject) => {
                image.onload = resolve;
                image.onerror = () => reject(
                    new Error(t("caseTemplates.errors.thePhotoCouldNotBeRead"))
                );
                image.src = objectUrl;
            });
            if (
                !image.naturalWidth
                || !image.naturalHeight
                || image.naturalWidth > 8192
                || image.naturalHeight > 8192
            ) {
                throw new Error(t("caseTemplates.content.theImageDimensionsAreNotSupported"));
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
                    throw new Error(t("caseTemplates.errors.thePhotoCouldNotBeProcessed"));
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

        throw new Error(t("caseTemplates.form.thePhotoIsStillTooLargeAfterResizingChooseAnotherImage"));
    }

    const API_ERROR_KEYS = {
        duplicate_filename: "caseTemplates.errors.templateNameAlreadyExists",
        invalid_blood_pressure: "caseTemplates.errors.invalidBloodPressure"
    };

    async function apiRequest(url, options, errorKey) {
        let response;
        try {
            response = await fetch(url, options);
        } catch (error) {
            throw new Error(t(errorKey), { cause: error });
        }
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            const error = new Error(t(API_ERROR_KEYS[result.error_code] || errorKey));
            error.code = result.error_code;
            error.details = result.error || null;
            error.status = response.status;
            console.error("Fallvorlagen-Anfrage fehlgeschlagen:", {
                url,
                status: response.status,
                code: error.code,
                details: error.details
            });
            throw error;
        }
        return result;
    }

    function setEditingTemplate(id) {
        editingTemplateId.value = id || "";
        deleteButton.hidden = !id;
        deleteButton.disabled = !id;
        saveButton.textContent = id
            ? t("caseTemplates.content.saveChanges")
            : t("caseTemplates.content.createTemplate");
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
        setStatus(libraryStatus, t("caseTemplates.content.loadingCaseTemplates"), false);

        try {
            const result = await apiRequest(
                "/api/case-templates",
                undefined,
                "home.errors.couldNotLoadCaseTemplates"
            );
            templateSelect.replaceChildren();

            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = t("caseTemplates.form.selectATemplate");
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

            const errors = result.errors.map(item =>
                t("home.errors.templateFileCouldNotBeRead", { file: item.file })
            );
            const summary = result.templates.length
                ? `${result.templates.length} ${t(result.templates.length === 1
                    ? "home.content.caseTemplateAvailable"
                    : "home.content.caseTemplatesAvailable")}.`
                : t("caseTemplates.content.noValidCaseTemplatesYet");
            setStatus(
                libraryStatus,
                [summary, ...errors].join(" "),
                errors.length > 0
            );
        } catch (error) {
            templateSelect.replaceChildren();
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = t("caseTemplates.errors.couldNotLoadTemplates");
            templateSelect.appendChild(placeholder);
            setStatus(
                libraryStatus,
                error.message,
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
            throw new Error(t("caseTemplates.form.enterANameForTheTemplate"));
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
            throw new Error(t("caseTemplates.form.enterBothBloodPressureValuesOrLeaveBothFieldsEmpty"));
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
        setStatus(editorStatus, t("caseTemplates.content.preparingPhoto"), false);
        try {
            const imageData = await compressCoverImage(file);
            if (requestSequence !== coverProcessSequence) return;
            coverImageData = imageData;
            renderCoverPreview();
            setStatus(editorStatus, t("caseTemplates.content.albumCoverPhotoAdded"), false);
        } catch (error) {
            if (requestSequence !== coverProcessSequence) return;
            coverInput.value = "";
            setStatus(editorStatus, error.message, true);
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
            t("caseTemplates.messages.albumCoverPhotoRemovedSaveTheTemplateToApplyTheChange"),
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
                t("caseTemplates.form.loadTheSelectedTemplateBeforeSavingIt"),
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
                `/api/case-templates/${encodeURIComponent(id)}`,
                undefined,
                "home.errors.theTemplateCouldNotBeRead"
            );
            fillForm(result.template);
            setEditingTemplate(id);
            setStatus(editorStatus, t("caseTemplates.content.templateLoadedYouCanEditItNow"), false);
            document.getElementById("template-name").focus();
        } catch (error) {
            setStatus(editorStatus, error.message, true);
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
        setStatus(editorStatus, t("caseTemplates.content.savingTemplate"), false);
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
                },
                id
                    ? "home.errors.theTemplateCouldNotBeUpdated"
                    : "home.errors.theTemplateCouldNotBeSaved"
            );
            setEditingTemplate(result.template.id);
            await loadTemplateLibrary(result.template.id);
            setStatus(
                editorStatus,
                t(id ? "home.content.changesSaved" : "home.content.templateCreated"),
                false
            );
        } catch (error) {
            setStatus(editorStatus, error.message, true);
        } finally {
            updateSaveButtonState();
        }
    });

    deleteButton.addEventListener("click", async () => {
        const id = editingTemplateId.value;
        if (!id) return;
        const name = document.getElementById("template-name").value.trim();
        const confirmation = t("caseTemplates.errors.deleteThisTemplateThisCannotBeUndone");
        if (!window.confirm(`${confirmation}\n\n${name}`)) return;

        deleteButton.disabled = true;
        try {
            await apiRequest(`/api/case-templates/${encodeURIComponent(id)}`, {
                method: "DELETE"
            }, "home.errors.theTemplateCouldNotBeDeleted");
            clearForm();
            await loadTemplateLibrary("");
            setStatus(editorStatus, t("caseTemplates.content.templateDeleted"), false);
        } catch (error) {
            setStatus(editorStatus, error.message, true);
        } finally {
            deleteButton.disabled = !editingTemplateId.value;
        }
    });

    loadTemplateLibrary("");
})();
