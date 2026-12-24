extends GdUnitTestSuite
## Temporary: proves that CI turns red. Reverted in the next commit.


func test_deliberate_failure_turns_ci_red() -> void:
	assert_int(1).is_equal(2)
