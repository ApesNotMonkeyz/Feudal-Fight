class_name BootReport
extends RefCounted
## Collects the engine facts that the boot scene shows and the smoke checks read.

## The line prefix that tools/ci/check.sh and the browser check look for.
const MARKER := "BOOT_OK"


## Returns the running engine version as "major.minor", such as "4.8".
static func engine_version() -> String:
	var info := Engine.get_version_info()
	return "%d.%d" % [info["major"], info["minor"]]


## Returns the engine version that project.godot was written for.
static func project_version() -> String:
	var features: PackedStringArray = ProjectSettings.get_setting("application/config/features")
	return features[0]


## Returns the renderer selected in the project settings.
static func rendering_method() -> String:
	return ProjectSettings.get_setting("rendering/renderer/rendering_method")


## Builds the single status line printed at startup.
static func status_line(version: String, renderer: String, platform: String) -> String:
	return "%s godot=%s renderer=%s platform=%s" % [MARKER, version, renderer, platform]
