# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Dozenten richten Patientensimulationen ein und steuern sie während des Trainings. Teilnehmende verfolgen den Patientenmonitor auf einem weiteren Gerät im lokalen Netzwerk.

## Product Purpose

TAVIQ ermöglicht interaktive Patientensimulationen, bei denen Dozenten Vitalwerte, EKG und Ereignisse steuern und den Verlauf anschließend gemeinsam auswerten.

## Positioning

Dozentensteuerung, Patientenmonitor und Auswertung sind in einem lokal betriebenen Trainingswerkzeug verbunden.

## Operating Context

TAVIQ läuft als portable Desktop-Anwendung auf dem Dozenten-PC und stellt die Simulation im lokalen WLAN oder LAN für weitere Geräte bereit. Fallvorlagen werden auf dem TAVIQ-Rechner verwaltet.

## Capabilities and Constraints

- Sitzungen enthalten eine Dozentensteuerung und einen Teilnehmendenmonitor.
- Fallvorlagen verwenden JSON-Inhalte mit der Dateiendung `.bp` und liegen im Ordner `Blueprints` neben TAVIQ.
- Der Fallvorlagen-Editor auf dem TAVIQ-Rechner kann Vorlagen erstellen, bearbeiten und löschen.
- Die Oberfläche unterstützt Deutsch und Englisch.

## Brand Commitments

Der Produktname ist TAVIQ. Die bestehende Anwendung und ihre TAVIQ-Markenassets bleiben erhalten.

## Evidence on Hand

- Produktbeschreibung und Startanleitung: `README.md`
- Markenassets: `flask-server/static/img/taviq-logo.png` und `flask-server/static/img/taviq-icon.png`
- Szenariovorlage: `Blueprints/Atemnot.bp`

## Product Principles

- Dozenten konfigurieren und steuern das Szenario.
- Teilnehmende erhalten eine auf den Simulationsverlauf abgestimmte Monitoransicht.
- Ereignisse und Maßnahmen dienen der gemeinsamen Nachbesprechung.
