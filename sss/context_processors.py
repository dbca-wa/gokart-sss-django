"""Context processors for the Django project."""


# Third-Party
# Typing

from django import conf

from sss.models import MapServer


def variables(request):
    kmi_server = ""
    try:
        kmi_server = MapServer.objects.get(name="kmi").url
    except:
        print("ERROR: getting kmi map server")

    base_url = f"{request.scheme}://{request.get_host()}"
    # Construct and return context
    return {
        #        "app_build_url": conf.settings.DEV_APP_BUILD_URL,
        "GIT_COMMIT_HASH": conf.settings.GIT_COMMIT_HASH,
        "DJANGO_SETTINGS": conf.settings,
        "settings": conf.settings,
        "kmi_url": base_url + kmi_server,
        "vue3_entry_script": conf.settings.VUE3_ENTRY_SCRIPT,
    }
