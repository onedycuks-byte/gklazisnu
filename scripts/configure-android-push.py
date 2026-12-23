#!/usr/bin/env python3
"""Apply Android settings required by the optional Capacitor Firebase Messaging plugin."""

from pathlib import Path
import re
import xml.etree.ElementTree as ET

android_dir = Path("android")
variables_file = android_dir / "variables.gradle"
manifest_file = android_dir / "app" / "src" / "main" / "AndroidManifest.xml"

if variables_file.exists():
    variables = variables_file.read_text(encoding="utf-8")
    updated = re.sub(
        r"(?m)^(\s*minSdkVersion\s*=\s*)\d+",
        r"\g<1>26",
        variables,
        count=1,
    )
    if updated == variables and not re.search(r"minSdkVersion\s*=\s*26", variables):
        raise SystemExit("Could not locate minSdkVersion in android/variables.gradle")
    variables_file.write_text(updated, encoding="utf-8")

if manifest_file.exists():
    ET.register_namespace("android", "http://schemas.android.com/apk/res/android")
    tree = ET.parse(manifest_file)
    root = tree.getroot()
    application = root.find("application")
    if application is None:
        raise SystemExit("AndroidManifest.xml has no application element")

    android_ns = "{http://schemas.android.com/apk/res/android}"
    required_metadata = {
        "firebase_messaging_installation_id_enabled": "true",
        "firebase_messaging_auto_init_enabled": "false",
    }
    for name, value in required_metadata.items():
        node = application.find(f"meta-data[@{android_ns}name='{name}']")
        if node is None:
            node = ET.SubElement(application, "meta-data")
            node.set(android_ns + "name", name)
        node.set(android_ns + "value", value)

    tree.write(manifest_file, encoding="utf-8", xml_declaration=True)

print("Android push-notification settings prepared.")
