extends GdUnitTestSuite
## Unit tests for BootReport.


func test_status_line_contains_every_field() -> void:
	var line := BootReport.status_line("1.2", "some_renderer", "SomeOS")

	assert_str(line).is_equal("BOOT_OK godot=1.2 renderer=some_renderer platform=SomeOS")


func test_engine_version_matches_project_version() -> void:
	assert_str(BootReport.engine_version()).is_equal(BootReport.project_version())


func test_project_uses_compatibility_renderer() -> void:
	assert_str(BootReport.rendering_method()).is_equal("gl_compatibility")
