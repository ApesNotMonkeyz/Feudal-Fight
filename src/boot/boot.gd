extends Control
## Technical boot scene: proves that the engine starts, runs scripts and draws.
## Replace it as the main scene when the first real scene exists.

@onready var _status: Label = %Status


func _ready() -> void:
	var line := BootReport.status_line(
		BootReport.engine_version(), BootReport.rendering_method(), OS.get_name()
	)
	_status.text = line
	# Wait for processed frames, so the marker also proves that the main loop runs.
	for _frame in 3:
		await get_tree().process_frame
	print(line)
