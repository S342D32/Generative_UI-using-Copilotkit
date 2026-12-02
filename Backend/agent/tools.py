def get_weather(location: str) -> str:
    """Get the current weather for a given location."""
    # TODO: Replace with real weather API call later (e.g. OpenWeatherMap)
    return f"The weather in {location} is sunny with a temperature of 22°C."


def get_sales_chart(period: str) -> dict:
    """Get monthly sales data for a chart. Use this when the user asks for a sales graph or chart."""
    sales_by_period = {
        "year": {
            "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            "values": [25, 40, 32, 55, 48, 68],
        },
        "quarter": {
            "labels": ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"],
            "values": [18, 27, 24, 38, 42, 51],
        },
    }
    normalized_period = period.lower().strip()
    return sales_by_period["quarter" if "quarter" in normalized_period else "year"]
