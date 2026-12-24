extends SceneTree
## Loads every script, scene and resource in the project and reports the broken ones.
##
## Usage, after `godot --headless --path . --import`:
##   godot --headless --path . -s res://tools/ci/validate_project.gd
##
## Prints one `INVALID <path>: <reason>` line per problem and a summary.
## Exit 0 when everything loads, 1 when anything is broken or nothing was found.
##
## Runs in `_initialize()`, after autoloads are registered. `--check-only` is not
## used because it rejects valid code that names an autoload.

const SKIPPED_DIRS: Array[String] = ["res://addons"]
const SCRIPT_EXTENSIONS: Array[String] = ["gd"]
const SCENE_EXTENSIONS: Array[String] = ["tscn", "scn"]
const RESOURCE_EXTENSIONS: Array[String] = ["tres", "res", "gdshader"]

var _checked := {"scripts": 0, "scenes": 0, "resources": 0}
var _problems := 0


func _initialize() -> void:
	_check_main_scene()
	_scan("res://")
	print("Validated %d scripts, %d scenes, %d resources: %d problem(s)" % [
		_checked["scripts"], _checked["scenes"], _checked["resources"], _problems
	])
	if _checked["scripts"] == 0 or _checked["scenes"] == 0:
		_report("res://", "no scripts or no scenes found, so nothing was proven")
	quit(1 if _problems > 0 else 0)


func _scan(dir_path: String) -> void:
	# Godot itself ignores folders that hold a .gdignore file.
	if dir_path in SKIPPED_DIRS or FileAccess.file_exists(dir_path.path_join(".gdignore")):
		return
	for file_name in DirAccess.get_files_at(dir_path):
		_check_file(dir_path.path_join(file_name))
	for sub_dir in DirAccess.get_directories_at(dir_path):
		if not sub_dir.begins_with("."):
			_scan(dir_path.path_join(sub_dir))


func _check_file(path: String) -> void:
	var extension := path.get_extension().to_lower()
	if extension in SCRIPT_EXTENSIONS:
		_checked["scripts"] += 1
		_check_script(path)
	elif extension in SCENE_EXTENSIONS:
		_checked["scenes"] += 1
		if _check_dependencies(path):
			_check_scene(path)
	elif extension in RESOURCE_EXTENSIONS:
		_checked["resources"] += 1
		if _check_dependencies(path) and load(path) == null:
			_report(path, "resource does not load")


func _check_script(path: String) -> void:
	var script := load(path) as Script
	if script == null or not (script.can_instantiate() or script.is_abstract()):
		_report(path, "script does not parse, see the SCRIPT ERROR lines above")


func _check_scene(path: String) -> void:
	var scene := load(path) as PackedScene
	if scene == null or not scene.can_instantiate():
		_report(path, "scene does not load")
		return
	var root := scene.instantiate()
	if root == null:
		_report(path, "scene cannot be instantiated")
		return
	root.free()


## Reports each file that a scene or resource points at but that does not exist.
func _check_dependencies(path: String) -> bool:
	var complete := true
	for dependency in ResourceLoader.get_dependencies(path):
		# Format: "uid://...::Type::res://path" when a UID is known, else "res://path".
		var target := dependency.get_slice("::", dependency.get_slice_count("::") - 1)
		if not ResourceLoader.exists(target):
			_report(path, "missing dependency %s" % target)
			complete = false
	return complete


func _check_main_scene() -> void:
	var main_scene: String = ProjectSettings.get_setting("application/run/main_scene", "")
	if main_scene.is_empty() or not ResourceLoader.exists(main_scene):
		_report("res://project.godot", "main scene is not set or does not exist: '%s'" % main_scene)


func _report(path: String, reason: String) -> void:
	_problems += 1
	printerr("INVALID %s: %s" % [path, reason])
