extends GdUnitTestSuite
## Integration test: the main scene loads, runs and shows its status.


func test_main_scene_shows_status_line() -> void:
	var main_scene: String = ProjectSettings.get_setting("application/run/main_scene")
	var runner := scene_runner(main_scene)

	await runner.simulate_frames(5)

	var status: Label = runner.scene().get_node("%Status")
	assert_str(status.text).starts_with(BootReport.MARKER)
