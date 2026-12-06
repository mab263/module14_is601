
import uuid

import pytest
from playwright.sync_api import expect


BASE_URL = "http://127.0.0.1:8000"


def unique_email():
    return f"test_{uuid.uuid4().hex[:12]}@example.com"


def register_user(page, email, password="TestPassword123"):
    page.goto(f"{BASE_URL}/register")
    page.locator("#email").fill(email)
    page.locator("#password").fill(password)
    page.locator("#confirm-password").fill(password)
    page.locator("#register-form button[type='submit']").click()
    expect(page.locator("#success-message")).to_have_text(
        "Registration successful!"
    )


def login_user(page, email, password="TestPassword123"):
    page.goto(f"{BASE_URL}/login")
    page.locator("#email").fill(email)
    page.locator("#password").fill(password)
    page.locator("#login-form button[type='submit']").click()
    expect(page.locator("#success-message")).to_have_text(
        "Login successful!"
    )


@pytest.mark.e2e
def test_hello_world(page, fastapi_server):
    """Verify that an unauthenticated visitor is directed to log in."""
    page.goto(BASE_URL)
    expect(page).to_have_url(f"{BASE_URL}/login")
    expect(page.locator("h1")).to_have_text("Log in")


@pytest.mark.e2e
def test_calculator_add(page, fastapi_server):
    """Register, log in, and add a calculation."""
    email = unique_email()
    register_user(page, email)
    login_user(page, email)

    page.goto(BASE_URL)
    expect(page.locator("h1")).to_have_text("My Calculations")

    page.locator("#a").fill("10")
    page.locator("#b").fill("5")
    page.locator("#type").select_option("Add")
    page.locator("#save-button").click()

    expect(page.locator("#success-message")).to_have_text(
        "Calculation added successfully."
    )
    expect(page.locator("#calculations-body")).to_contain_text("15")


@pytest.mark.e2e
def test_calculator_divide_by_zero(page, fastapi_server):
    """Verify that division by zero is rejected by the frontend."""
    email = unique_email()
    register_user(page, email)
    login_user(page, email)

    page.goto(BASE_URL)
    page.locator("#a").fill("10")
    page.locator("#b").fill("0")
    page.locator("#type").select_option("Divide")
    page.locator("#save-button").click()

    expect(page.locator("#b-error")).to_have_text(
        "Cannot divide by zero."
    )
    expect(page.locator("#calculations-body")).to_be_empty()