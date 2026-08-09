/* =====================================================
GLOBAL LOCATION
===================================================== */

let currentLocation = {
    latitude: null,
    longitude: null,
    accuracy: null,
    village: null
};


/* =====================================================
GET LOCATION
===================================================== */

function getLocation() {

    console.log("Starting GPS location detection...");

    if (!navigator.geolocation) {

        updateLocationStatus(
            "❌ Your browser does not support GPS location."
        );

        alert(
            "Your browser does not support GPS location."
        );

        return;
    }


    updateLocationStatus(
        "📍 Detecting your location..."
    );


    navigator.geolocation.getCurrentPosition(

        async function(position) {

            console.log(
                "GPS position received:",
                position
            );


            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;

            const accuracy =
                position.coords.accuracy;


            currentLocation.latitude =
                latitude;

            currentLocation.longitude =
                longitude;

            currentLocation.accuracy =
                accuracy;


            /*
             * IMPORTANT:
             * Show GPS coordinates immediately.
             */

            updateAllLocationDisplays(
                latitude,
                longitude,
                accuracy,
                "Current Area"
            );


            /*
             * Send coordinates to Flask.
             */

            try {

                const response =
                    await fetch(
                        `/api/location?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&accuracy=${encodeURIComponent(accuracy)}`
                    );


                if (!response.ok) {

                    throw new Error(
                        `Location API returned ${response.status}`
                    );
                }


                const data =
                    await response.json();


                console.log(
                    "Location API response:",
                    data
                );


                if (data.success) {

                    currentLocation.village =
                        data.village ||
                        "Current Area";


                    updateAllLocationDisplays(
                        latitude,
                        longitude,
                        accuracy,
                        currentLocation.village
                    );

                }

            } catch (error) {

                console.error(
                    "Location API error:",
                    error
                );


                /*
                 * GPS coordinates are already
                 * displayed, so don't erase them.
                 */

                updateLocationStatus(
                    `📍 ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                );
            }

        },


        function(error) {

            console.error(
                "GPS error:",
                error
            );


            let message =
                "Unable to detect location.";


            if (error.code === 1) {

                message =
                    "Location permission was denied. Please allow location access.";

            }

            else if (error.code === 2) {

                message =
                    "Location information is unavailable.";

            }

            else if (error.code === 3) {

                message =
                    "Location request timed out. Please try again.";

            }


            updateLocationStatus(
                "⚠️ " + message
            );


            alert(
                "📍 " + message
            );

        },


        {

            enableHighAccuracy: true,

            timeout: 20000,

            maximumAge: 0

        }
    );
}


/* =====================================================
UPDATE LOCATION DISPLAY
===================================================== */

function updateAllLocationDisplays(
    latitude,
    longitude,
    accuracy,
    village
) {

    const locationText =
        `📍 ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;


    const accuracyText =
        accuracy
            ? `Accuracy: ±${Math.round(accuracy)} meters`
            : "";


    const areaText =
        `🏘️ ${village || "Current Area"}`;


    console.log(
        "Updating location displays:",
        latitude,
        longitude,
        accuracy,
        village
    );


    /* HERO */

    const hero =
        document.getElementById(
            "heroLocationStatus"
        );


    if (hero) {

        hero.innerHTML =
            `${areaText}<br>
             <small>${locationText}</small><br>
             <small>${accuracyText}</small>`;
    }


    /* HOME LOCATION CARD */

    const result =
        document.getElementById(
            "locationResult"
        );


    if (result) {

        result.innerHTML =
            `${areaText}<br>
             ${locationText}<br>
             <small>${accuracyText}</small>`;
    }


    /* DASHBOARD */

    const dashboard =
        document.getElementById(
            "dashboardLocation"
        );


    if (dashboard) {

        dashboard.innerHTML =
            `🟢 ${village || "Current Area"}<br>
             <small>${locationText}</small>`;
    }


    /* SOS */

    const sos =
        document.getElementById(
            "sosLocation"
        );


    if (sos) {

        sos.innerHTML =
            `${areaText}<br>
             ${locationText}<br>
             <small>${accuracyText}</small>`;
    }


    /* HAZARD LOCATION */

    const hazardLocation =
        document.getElementById(
            "hazardLocationText"
        );


    if (hazardLocation) {

        hazardLocation.textContent =
            locationText;
    }


    const hazardVillage =
        document.getElementById(
            "hazardVillageText"
        );


    if (hazardVillage) {

        hazardVillage.textContent =
            `${areaText} • ${accuracyText}`;
    }


    setValue(
        "hazardLatitude",
        latitude
    );


    setValue(
        "hazardLongitude",
        longitude
    );


    setValue(
        "hazardVillage",
        village || "Current Area"
    );


    setValue(
        "hazardAccuracy",
        accuracy
    );


    /* ACCIDENT LOCATION */

    const accidentLocation =
        document.getElementById(
            "accidentLocationText"
        );


    if (accidentLocation) {

        accidentLocation.textContent =
            locationText;
    }


    const accidentVillage =
        document.getElementById(
            "accidentVillageText"
        );


    if (accidentVillage) {

        accidentVillage.textContent =
            `${areaText} • ${accuracyText}`;
    }


    setValue(
        "accidentLatitude",
        latitude
    );


    setValue(
        "accidentLongitude",
        longitude
    );


    setValue(
        "accidentVillage",
        village || "Current Area"
    );


    /* SOS GOOGLE MAP */

    const mapButton =
        document.getElementById(
            "sosMapButton"
        );


    if (mapButton) {

        mapButton.href =
            `https://www.google.com/maps?q=${latitude},${longitude}`;

        mapButton.style.display =
            "inline-block";
    }
}


/* =====================================================
SET INPUT VALUE
===================================================== */

function setValue(id, value) {

    const element =
        document.getElementById(id);


    if (element) {

        element.value =
            value ?? "";
    }
}


/* =====================================================
LOCATION STATUS
===================================================== */

function updateLocationStatus(message) {

    const hero =
        document.getElementById(
            "heroLocationStatus"
        );


    if (hero) {

        hero.textContent =
            message;
    }


    const result =
        document.getElementById(
            "locationResult"
        );


    if (result) {

        result.textContent =
            message;
    }


    const dashboard =
        document.getElementById(
            "dashboardLocation"
        );


    if (dashboard) {

        dashboard.textContent =
            message;
    }
}


/* =====================================================
HAZARD LOCATION
===================================================== */

function attachHazardLocation() {

    getLocation();
}


function detectHazardArea() {

    getLocation();
}


function focusReporterName() {

    document
        .getElementById("reporterName")
        ?.focus();
}


function openHazardPhotoPicker() {

    document
        .getElementById("hazardImage")
        ?.click();
}


/* =====================================================
ACCIDENT LOCATION
===================================================== */

function attachAccidentLocation() {

    getLocation();
}


/* =====================================================
REMOVE HAZARD IMAGE
===================================================== */

function removeHazardImage() {

    const input =
        document.getElementById(
            "hazardImage"
        );


    const preview =
        document.getElementById(
            "hazardImagePreview"
        );


    if (input) {

        input.value = "";
    }


    if (preview) {

        preview.style.display =
            "none";
    }
}


/* =====================================================
SUBMIT HAZARD
===================================================== */

async function submitHazard(event) {

    event.preventDefault();


    const form =
        event.target;


    const message =
        document.getElementById(
            "hazardMessage"
        );


    if (message) {

        message.textContent =
            "Submitting hazard report...";
    }


    const formData =
        new FormData(form);


    try {

        const response =
            await fetch(
                "/api/hazards",
                {
                    method: "POST",
                    body: formData
                }
            );


        const data =
            await response.json();


        if (data.success) {

            if (message) {

                message.textContent =
                    "✅ " + data.message;
            }


            form.reset();


            removeHazardImage();


            /*
             * Don't lose current location
             * after resetting the form.
             */

            if (
                currentLocation.latitude !== null
            ) {

                updateAllLocationDisplays(
                    currentLocation.latitude,
                    currentLocation.longitude,
                    currentLocation.accuracy,
                    currentLocation.village
                );
            }


            loadHazards();

        } else {

            if (message) {

                message.textContent =
                    "❌ " + data.message;
            }
        }


    } catch (error) {

        console.error(
            "Hazard submit error:",
            error
        );


        if (message) {

            message.textContent =
                "❌ Unable to submit report.";
        }
    }
}


/* =====================================================
LOAD HAZARDS
===================================================== */

async function loadHazards() {

    const container =
        document.getElementById(
            "hazardReports"
        );


    if (!container) {
        return;
    }


    try {

        const response =
            await fetch(
                "/api/hazards"
            );


        const data =
            await response.json();


        if (!data.success) {

            container.innerHTML =
                `<div class="empty-history">
                    Unable to load reports.
                </div>`;

            return;
        }


        if (
            !data.reports ||
            data.reports.length === 0
        ) {

            container.innerHTML =
                `<div class="empty-history">
                    🚧 No hazard reports yet.
                </div>`;

            return;
        }


        container.innerHTML =
            data.reports.map(
                report => `

                <div class="report-item">

                    <h3>
                        🚧 ${escapeHTML(
                            report.hazard_type
                        )}
                    </h3>

                    <p>
                        👤 ${escapeHTML(
                            report.reporter_name
                        )}
                    </p>

                    <p>
                        📝 ${escapeHTML(
                            report.description
                        )}
                    </p>

                    <p>
                        🏘️ ${escapeHTML(
                            report.village ||
                            "Location unavailable"
                        )}
                    </p>

                    <p>
                        📍 ${escapeHTML(
                            report.latitude ||
                            ""
                        )},
                        ${escapeHTML(
                            report.longitude ||
                            ""
                        )}
                    </p>

                    <p>
                        🕒 ${escapeHTML(
                            report.created_at
                        )}
                    </p>

                    ${
                        report.image_url
                        ?
                        `<img
                            src="${escapeHTML(
                                report.image_url
                            )}"
                            class="report-image"
                            alt="Hazard image">`
                        :
                        ""
                    }

                </div>

            `
            ).join("");


    } catch (error) {

        console.error(
            "Load hazards error:",
            error
        );
    }
}


/* =====================================================
SUBMIT ACCIDENT
===================================================== */

async function submitAccident(event) {

    event.preventDefault();


    const form =
        event.target;


    const message =
        document.getElementById(
            "accidentMessage"
        );


    if (message) {

        message.textContent =
            "Submitting accident report...";
    }


    const formData =
        new FormData(form);


    try {

        const response =
            await fetch(
                "/api/accidents",
                {
                    method: "POST",
                    body: formData
                }
            );


        const data =
            await response.json();


        if (data.success) {

            if (message) {

                message.textContent =
                    "✅ " + data.message;
            }


            form.reset();


            if (
                currentLocation.latitude !== null
            ) {

                updateAllLocationDisplays(
                    currentLocation.latitude,
                    currentLocation.longitude,
                    currentLocation.accuracy,
                    currentLocation.village
                );
            }

        } else {

            if (message) {

                message.textContent =
                    "❌ " + data.message;
            }
        }


    } catch (error) {

        console.error(
            "Accident submit error:",
            error
        );


        if (message) {

            message.textContent =
                "❌ Unable to submit accident report.";
        }
    }
}


/* =====================================================
LOAD INCIDENTS
===================================================== */

async function loadIncidents() {

    const container =
        document.getElementById(
            "incidentHistory"
        );


    if (!container) {
        return;
    }


    try {

        const response =
            await fetch(
                "/api/incidents"
            );


        const data =
            await response.json();


        if (
            !data.success ||
            !data.incidents ||
            data.incidents.length === 0
        ) {

            container.innerHTML =
                `<div class="empty-history">
                    No incidents or accidents recorded yet.
                </div>`;

            return;
        }


        container.innerHTML =
            data.incidents.map(
                incident => `

                <div class="history-item">

                    <strong>

                        ${
                            incident.incident_type === "ACCIDENT"
                            ? "🚑 ACCIDENT"
                            : "🚧 HAZARD"
                        }

                    </strong>

                    <p>
                        Type:
                        ${escapeHTML(
                            incident.type || ""
                        )}
                    </p>

                    <p>
                        👤
                        ${escapeHTML(
                            incident.reporter_name ||
                            "Unknown"
                        )}
                    </p>

                    <p>
                        🏘️
                        ${escapeHTML(
                            incident.village ||
                            "Location unavailable"
                        )}
                    </p>

                    <p>
                        📍
                        ${escapeHTML(
                            incident.latitude ||
                            ""
                        )},
                        ${escapeHTML(
                            incident.longitude ||
                            ""
                        )}
                    </p>

                    <p>
                        ${escapeHTML(
                            incident.description ||
                            ""
                        )}
                    </p>

                    <p>
                        🕒
                        ${escapeHTML(
                            incident.created_at ||
                            ""
                        )}
                    </p>

                </div>

            `
            ).join("");


    } catch (error) {

        console.error(
            "Load incidents error:",
            error
        );
    }
}


/* =====================================================
CLEAR HISTORY
===================================================== */

async function clearHistory() {

    const confirmed =
        confirm(
            "Are you sure you want to clear incident history?"
        );


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                "/api/incidents",
                {
                    method: "DELETE"
                }
            );


        const data =
            await response.json();


        if (data.success) {

            loadIncidents();

        } else {

            alert(
                data.message
            );
        }


    } catch (error) {

        console.error(
            "Clear history error:",
            error
        );


        alert(
            "Unable to clear history."
        );
    }
}


/* =====================================================
SOS
===================================================== */

function triggerSOS() {

    /*
     * If we don't have a location yet,
     * try to detect it.
     */

    if (
        currentLocation.latitude === null
    ) {

        getLocation();
    }


    const modal =
        document.getElementById(
            "sosModal"
        );


    const reporter =
        document.getElementById(
            "reporterName"
        );


    const accidentReporter =
        document.getElementById(
            "accidentReporterName"
        );


    const sosReporter =
        document.getElementById(
            "sosReporter"
        );


    if (sosReporter) {

        sosReporter.textContent =
            reporter?.value ||
            accidentReporter?.value ||
            "Not provided";
    }


    if (
        currentLocation.latitude !== null &&
        currentLocation.longitude !== null
    ) {

        updateAllLocationDisplays(
            currentLocation.latitude,
            currentLocation.longitude,
            currentLocation.accuracy,
            currentLocation.village ||
            "Current Area"
        );
    }


    if (modal) {

        modal.classList.add(
            "active"
        );
    }
}


function closeSOS() {

    const modal =
        document.getElementById(
            "sosModal"
        );


    if (modal) {

        modal.classList.remove(
            "active"
        );
    }
}


/* =====================================================
AI SAFETY GUIDANCE
===================================================== */

function getAdvice() {

    const input =
        document.getElementById(
            "emergencyInput"
        );


    const response =
        document.getElementById(
            "aiResponse"
        );


    if (!input || !response) {
        return;
    }


    const situation =
        input.value.trim();


    if (!situation) {

        response.textContent =
            "Please describe your situation first.";

        return;
    }


    const text =
        situation.toLowerCase();


    let advice =
        "";


    if (
        text.includes("accident") ||
        text.includes("crash") ||
        text.includes("collision")
    ) {

        advice =
            "🚨 Stay calm. Move to a safe location if possible. " +
            "Check whether anyone is injured and contact emergency " +
            "services immediately. Avoid standing in moving traffic.";
    }


    else if (
        text.includes("fire") ||
        text.includes("burn")
    ) {

        advice =
            "🔥 Move away from the vehicle or fire immediately. " +
            "Do not approach a burning vehicle. Call emergency " +
            "services and keep a safe distance.";
    }


    else if (
        text.includes("pothole") ||
        text.includes("road")
    ) {

        advice =
            "🚧 Slow down, maintain a safe distance from other vehicles, " +
            "and avoid sudden steering. If safe, report the road hazard " +
            "through RoadGuardian AI.";
    }


    else if (
        text.includes("injury") ||
        text.includes("bleeding")
    ) {

        advice =
            "🩹 Seek emergency medical assistance immediately. " +
            "Avoid moving an injured person unless staying there " +
            "creates immediate danger.";
    }


    else {

        advice =
            "🛡️ Stay calm, move to a safe location, avoid unnecessary " +
            "risk, and contact emergency services if there is immediate danger. " +
            "RoadGuardian AI provides general safety guidance.";
    }


    response.textContent =
        advice;
}


/* =====================================================
HTML ESCAPE
===================================================== */

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";
    }


    return String(value)

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );
}


/* =====================================================
PAGE INITIALIZATION
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function() {

        console.log(
            "RoadGuardian AI loaded."
        );


        /* =================================================
        AUTO DETECT LOCATION
        ================================================= */

        /*
         * This automatically asks for location
         * when the page opens.
         */

        setTimeout(
            function() {

                getLocation();

            },
            500
        );


        /* =================================================
        HAZARD IMAGE PREVIEW
        ================================================= */

        const imageInput =
            document.getElementById(
                "hazardImage"
            );


        if (imageInput) {

            imageInput.addEventListener(
                "change",
                function() {

                    const file =
                        this.files[0];


                    if (!file) {
                        return;
                    }


                    const reader =
                        new FileReader();


                    reader.onload =
                        function(event) {

                            const preview =
                                document.getElementById(
                                    "hazardPreview"
                                );


                            const container =
                                document.getElementById(
                                    "hazardImagePreview"
                                );


                            if (preview) {

                                preview.src =
                                    event.target.result;
                            }


                            if (container) {

                                container.style.display =
                                    "block";
                            }
                        };


                    reader.readAsDataURL(
                        file
                    );

                }
            );
        }


        /* =================================================
        HAZARD FORM
        ================================================= */

        const hazardForm =
            document.getElementById(
                "hazardForm"
            );


        if (hazardForm) {

            hazardForm.addEventListener(
                "submit",
                submitHazard
            );

            loadHazards();
        }


        /* =================================================
        ACCIDENT FORM
        ================================================= */

        const accidentForm =
            document.getElementById(
                "accidentForm"
            );


        if (accidentForm) {

            accidentForm.addEventListener(
                "submit",
                submitAccident
            );
        }


        /* =================================================
        DASHBOARD
        ================================================= */

        const incidentHistory =
            document.getElementById(
                "incidentHistory"
            );


        if (incidentHistory) {

            loadIncidents();
        }

    }
);


/* =====================================================
ESC KEY
===================================================== */

document.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Escape") {

            closeSOS();
        }

    }
);