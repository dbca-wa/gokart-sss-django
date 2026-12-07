# Third-Party
from django import shortcuts
from django.shortcuts import redirect
from django.utils.decorators import method_decorator
from django.views.decorators.clickjacking import xframe_options_exempt
from django.views.generic import base


@method_decorator(xframe_options_exempt, name="dispatch")
class HomePage(base.TemplateView):
    """Home page view."""

    # Template name
    template_name = "sss/home.html"
    error_template = "sss/error_message.html"

    def get(self, request, *args, **kwargs):
        """Provides the GET request endpoint for the HomePage view.

        Args:
            request (http.HttpRequest): The incoming HTTP request.
            *args (Any): Extra positional arguments.
            **kwargs (Any): Extra keyword arguments.

        Returns:
            http.HttpResponse: The rendered template response.
        """
        # Construct Context
        context: dict[str, Any] = {}

        if request.user.is_authenticated:
            return shortcuts.render(request, self.template_name, context)
        else:
            return shortcuts.render(request, self.error_template, context)
        # Render Template and Return


def sss_redirect(request):
    return redirect("home")


def debug_page(request):
    context = {}
    if request.user.is_authenticated:
        return shortcuts.render(request, "sss/debug.html", context)
    return shortcuts.render(request, "sss/error_message.html", context)
