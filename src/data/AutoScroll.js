"use strict";

// Get the options
chrome.storage.local.get(defaults).then((options) => {
  // Update the options when they change
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local") {
      Object.keys(changes).forEach((key) => {
        const change = changes[key];
        if ("newValue" in change) {
          options[key] = change.newValue;
        } else if ("oldValue" in change) {
          options[key] = defaults[key];
        }
      });
    }
  });

  var RAD_TO_DEG = Math.PI / 180

  var math = {
    hypot: function (x, y) {
      return Math.sqrt(x * x + y * y)
    },

    /*min: function (num, cap) {
      var neg = cap * -1
      return (num > neg && num < 0
               ? neg
               : (num < cap && num > 0
                   ? cap
                   : num))
    },*/

    max: function (num, cap) {
      var neg = cap * -1
      return (num > cap
               ? cap
               : (num < neg
                   ? neg
                   : num))
    },

    angle: function (x, y) {
      var angle = Math.atan(y / x) / RAD_TO_DEG
      if (x < 0) {
        angle += 180
      } else if (y < 0) {
        angle += 360
      }
      return angle
    }
  }


  var svgBoth       = "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjwhLS0gQ3JlYXRlZCB3aXRoIElua3NjYXBlIChodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy8pIC0tPgoKPHN2ZwogICB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iCiAgIHhtbG5zOmNjPSJodHRwOi8vY3JlYXRpdmVjb21tb25zLm9yZy9ucyMiCiAgIHhtbG5zOnJkZj0iaHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyIKICAgeG1sbnM6c3ZnPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIKICAgeG1sbnM6c29kaXBvZGk9Imh0dHA6Ly9zb2RpcG9kaS5zb3VyY2Vmb3JnZS5uZXQvRFREL3NvZGlwb2RpLTAuZHRkIgogICB4bWxuczppbmtzY2FwZT0iaHR0cDovL3d3dy5pbmtzY2FwZS5vcmcvbmFtZXNwYWNlcy9pbmtzY2FwZSIKICAgaWQ9InN2ZzIiCiAgIHZlcnNpb249IjEuMSIKICAgaW5rc2NhcGU6dmVyc2lvbj0iMC45MSByMTM3MjUiCiAgIHdpZHRoPSIyNiIKICAgaGVpZ2h0PSIyNiIKICAgdmlld0JveD0iMCAwIDI2IDI2IgogICBzb2RpcG9kaTpkb2NuYW1lPSJib3RoLnN2ZyI+CiAgPG1ldGFkYXRhCiAgICAgaWQ9Im1ldGFkYXRhOCI+CiAgICA8cmRmOlJERj4KICAgICAgPGNjOldvcmsKICAgICAgICAgcmRmOmFib3V0PSIiPgogICAgICAgIDxkYzpmb3JtYXQ+aW1hZ2Uvc3ZnK3htbDwvZGM6Zm9ybWF0PgogICAgICAgIDxkYzp0eXBlCiAgICAgICAgICAgcmRmOnJlc291cmNlPSJodHRwOi8vcHVybC5vcmcvZGMvZGNtaXR5cGUvU3RpbGxJbWFnZSIgLz4KICAgICAgICA8ZGM6dGl0bGUgLz4KICAgICAgPC9jYzpXb3JrPgogICAgPC9yZGY6UkRGPgogIDwvbWV0YWRhdGE+CiAgPGRlZnMKICAgICBpZD0iZGVmczYiPgogICAgPGxpbmVhckdyYWRpZW50CiAgICAgICBpbmtzY2FwZTpjb2xsZWN0PSJhbHdheXMiCiAgICAgICBpZD0ibGluZWFyR3JhZGllbnQ2NjYzIj4KICAgICAgPHN0b3AKICAgICAgICAgc3R5bGU9InN0b3AtY29sb3I6I2VhZDBjZjtzdG9wLW9wYWNpdHk6MSIKICAgICAgICAgb2Zmc2V0PSIwIgogICAgICAgICBpZD0ic3RvcDY2NjUiIC8+CiAgICAgIDxzdG9wCiAgICAgICAgIHN0eWxlPSJzdG9wLWNvbG9yOiM3Njc2NzY7c3RvcC1vcGFjaXR5OjEiCiAgICAgICAgIG9mZnNldD0iMSIKICAgICAgICAgaWQ9InN0b3A2NjY3IiAvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICAgIDxsaW5lYXJHcmFkaWVudAogICAgICAgaW5rc2NhcGU6Y29sbGVjdD0iYWx3YXlzIgogICAgICAgaWQ9ImxpbmVhckdyYWRpZW50NDU0NSI+CiAgICAgIDxzdG9wCiAgICAgICAgIHN0eWxlPSJzdG9wLWNvbG9yOiNmZmZmZmY7c3RvcC1vcGFjaXR5OjEiCiAgICAgICAgIG9mZnNldD0iMCIKICAgICAgICAgaWQ9InN0b3A0NTQ3IiAvPgogICAgICA8c3RvcAogICAgICAgICBzdHlsZT0ic3RvcC1jb2xvcjojZTNkOWQzO3N0b3Atb3BhY2l0eToxIgogICAgICAgICBvZmZzZXQ9IjEiCiAgICAgICAgIGlkPSJzdG9wNDU0OSIgLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgICA8cmFkaWFsR3JhZGllbnQKICAgICAgIGlua3NjYXBlOmNvbGxlY3Q9ImFsd2F5cyIKICAgICAgIHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQ1NDUiCiAgICAgICBpZD0icmFkaWFsR3JhZGllbnQ0NTUxIgogICAgICAgY3g9IjExLjI1NDI5MiIKICAgICAgIGN5PSIxMS41Njk4MzciCiAgICAgICBmeD0iMTEuMjU0MjkyIgogICAgICAgZnk9IjExLjU2OTgzNyIKICAgICAgIHI9IjEzIgogICAgICAgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBncmFkaWVudFRyYW5zZm9ybT0ibWF0cml4KDEuODAwODEwNCwwLDAsMS44MDA4MTA0LC05LjM5MTg0NTksLTkuNTg1MDgyNikiIC8+CiAgICA8bGluZWFyR3JhZGllbnQKICAgICAgIGlua3NjYXBlOmNvbGxlY3Q9ImFsd2F5cyIKICAgICAgIHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDY2NjMiCiAgICAgICBpZD0ibGluZWFyR3JhZGllbnQ2NjY5IgogICAgICAgeDE9IjMuNSIKICAgICAgIHkxPSIzLjc1IgogICAgICAgeDI9IjIyLjI1IgogICAgICAgeTI9IjIyIgogICAgICAgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+CiAgPC9kZWZzPgogIDxzb2RpcG9kaTpuYW1lZHZpZXcKICAgICBwYWdlY29sb3I9IiNjOTE1MTUiCiAgICAgYm9yZGVyY29sb3I9IiM2NjY2NjYiCiAgICAgYm9yZGVyb3BhY2l0eT0iMSIKICAgICBvYmplY3R0b2xlcmFuY2U9IjEwIgogICAgIGdyaWR0b2xlcmFuY2U9IjEwIgogICAgIGd1aWRldG9sZXJhbmNlPSIxMCIKICAgICBpbmtzY2FwZTpwYWdlb3BhY2l0eT0iMCIKICAgICBpbmtzY2FwZTpwYWdlc2hhZG93PSIyIgogICAgIGlua3NjYXBlOndpbmRvdy13aWR0aD0iMTQyOCIKICAgICBpbmtzY2FwZTp3aW5kb3ctaGVpZ2h0PSI4NzYiCiAgICAgaWQ9Im5hbWVkdmlldzQiCiAgICAgc2hvd2dyaWQ9ImZhbHNlIgogICAgIGZpdC1tYXJnaW4tdG9wPSIwIgogICAgIGZpdC1tYXJnaW4tbGVmdD0iMCIKICAgICBmaXQtbWFyZ2luLXJpZ2h0PSIwIgogICAgIGZpdC1tYXJnaW4tYm90dG9tPSIwIgogICAgIGlua3NjYXBlOnpvb209IjgiCiAgICAgaW5rc2NhcGU6Y3g9IjUuMzEwMDEzIgogICAgIGlua3NjYXBlOmN5PSIyMC4zMTU3NzEiCiAgICAgaW5rc2NhcGU6d2luZG93LXg9IjQ3IgogICAgIGlua3NjYXBlOndpbmRvdy15PSI0IgogICAgIGlua3NjYXBlOndpbmRvdy1tYXhpbWl6ZWQ9IjAiCiAgICAgaW5rc2NhcGU6Y3VycmVudC1sYXllcj0ic3ZnMiIKICAgICBib3JkZXJsYXllcj0iZmFsc2UiIC8+CiAgPGNpcmNsZQogICAgIHN0eWxlPSJvcGFjaXR5OjE7ZmlsbDp1cmwoI3JhZGlhbEdyYWRpZW50NDU1MSk7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOmV2ZW5vZGQ7c3Ryb2tlOnVybCgjbGluZWFyR3JhZGllbnQ2NjY5KTtzdHJva2Utd2lkdGg6MTtzdHJva2UtbWl0ZXJsaW1pdDo0O3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2UtZGFzaG9mZnNldDowO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgaWQ9InBhdGg0MjM0IgogICAgIGN4PSIxMyIKICAgICBjeT0iMTMiCiAgICAgcj0iMTIuNSIgLz4KICA8Y2lyY2xlCiAgICAgc3R5bGU9Im9wYWNpdHk6MTtmaWxsOiMwMDAwMDA7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOmV2ZW5vZGQ7c3Ryb2tlOm5vbmU7c3Ryb2tlLXdpZHRoOjAuNzYzMTA4MzE7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLWRhc2hvZmZzZXQ6MDtzdHJva2Utb3BhY2l0eToxIgogICAgIGlkPSJwYXRoNDI1NSIKICAgICBjeD0iMTMiCiAgICAgY3k9IjEzIgogICAgIHI9IjIiIC8+CiAgPHBhdGgKICAgICBzb2RpcG9kaTp0eXBlPSJzdGFyIgogICAgIHN0eWxlPSJvcGFjaXR5OjE7ZmlsbDojMDAwMDAwO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lO3N0cm9rZS13aWR0aDoxO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1kYXNob2Zmc2V0OjA7c3Ryb2tlLW9wYWNpdHk6MSIKICAgICBpZD0icGF0aDQyOTMiCiAgICAgc29kaXBvZGk6c2lkZXM9IjMiCiAgICAgc29kaXBvZGk6Y3g9IjExLjk3NjYyMSIKICAgICBzb2RpcG9kaTpjeT0iNi42ODcxNDYyIgogICAgIHNvZGlwb2RpOnIxPSIxLjM4MTM3NzMiCiAgICAgc29kaXBvZGk6cjI9IjAuNjkwNjg4NjEiCiAgICAgc29kaXBvZGk6YXJnMT0iLTEuNTcwNzk2MyIKICAgICBzb2RpcG9kaTphcmcyPSItMC41MjM1OTg3OCIKICAgICBpbmtzY2FwZTpmbGF0c2lkZWQ9ImZhbHNlIgogICAgIGlua3NjYXBlOnJvdW5kZWQ9IjAiCiAgICAgaW5rc2NhcGU6cmFuZG9taXplZD0iMCIKICAgICBkPSJtIDExLjk3NjYyMSw1LjMwNTc2ODggMC41OTgxNTQsMS4wMzYwMzMxIDAuNTk4MTU0LDEuMDM2MDMzIC0xLjE5NjMwOCwtMWUtNyAtMS4xOTYzMDgsMCAwLjU5ODE1NCwtMS4wMzYwMzI5IHoiCiAgICAgaW5rc2NhcGU6dHJhbnNmb3JtLWNlbnRlci15PSItMC44MzMzMzI5NSIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgyLjUwNzcxNTcsMCwwLDIuNDEzMDUwNSwtMTcuMDMzOTYsLTkuODAzMDg4KSIgLz4KICA8cGF0aAogICAgIHNvZGlwb2RpOnR5cGU9InN0YXIiCiAgICAgc3R5bGU9Im9wYWNpdHk6MTtmaWxsOiMwMDAwMDA7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOmV2ZW5vZGQ7c3Ryb2tlOm5vbmU7c3Ryb2tlLXdpZHRoOjE7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLWRhc2hvZmZzZXQ6MDtzdHJva2Utb3BhY2l0eToxIgogICAgIGlkPSJwYXRoNDI5My02IgogICAgIHNvZGlwb2RpOnNpZGVzPSIzIgogICAgIHNvZGlwb2RpOmN4PSIxMS45NzY2MjEiCiAgICAgc29kaXBvZGk6Y3k9IjYuNjg3MTQ2MiIKICAgICBzb2RpcG9kaTpyMT0iMS4zODEzNzczIgogICAgIHNvZGlwb2RpOnIyPSIwLjY5MDY4ODYxIgogICAgIHNvZGlwb2RpOmFyZzE9Ii0xLjU3MDc5NjMiCiAgICAgc29kaXBvZGk6YXJnMj0iLTAuNTIzNTk4NzgiCiAgICAgaW5rc2NhcGU6ZmxhdHNpZGVkPSJmYWxzZSIKICAgICBpbmtzY2FwZTpyb3VuZGVkPSIwIgogICAgIGlua3NjYXBlOnJhbmRvbWl6ZWQ9IjAiCiAgICAgZD0ibSAxMS45NzY2MjEsNS4zMDU3Njg4IDAuNTk4MTU0LDEuMDM2MDMzMSAwLjU5ODE1NCwxLjAzNjAzMyAtMS4xOTYzMDgsLTFlLTcgLTEuMTk2MzA4LDAgMC41OTgxNTQsLTEuMDM2MDMyOSB6IgogICAgIGlua3NjYXBlOnRyYW5zZm9ybS1jZW50ZXIteT0iMC44MzMzMzI3MSIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgyLjUwNzcxNTcsMCwwLC0yLjQxMzA1MDUsLTE3LjAzMzk2LDM1LjgwMzA4OCkiIC8+CiAgPHBhdGgKICAgICBzb2RpcG9kaTp0eXBlPSJzdGFyIgogICAgIHN0eWxlPSJvcGFjaXR5OjE7ZmlsbDojMDAwMDAwO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lO3N0cm9rZS13aWR0aDoxO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1kYXNob2Zmc2V0OjA7c3Ryb2tlLW9wYWNpdHk6MSIKICAgICBpZD0icGF0aDQyOTMtNi01IgogICAgIHNvZGlwb2RpOnNpZGVzPSIzIgogICAgIHNvZGlwb2RpOmN4PSIxMS45NzY2MjEiCiAgICAgc29kaXBvZGk6Y3k9IjYuNjg3MTQ2MiIKICAgICBzb2RpcG9kaTpyMT0iMS4zODEzNzczIgogICAgIHNvZGlwb2RpOnIyPSIwLjY5MDY4ODYxIgogICAgIHNvZGlwb2RpOmFyZzE9Ii0xLjU3MDc5NjMiCiAgICAgc29kaXBvZGk6YXJnMj0iLTAuNTIzNTk4NzgiCiAgICAgaW5rc2NhcGU6ZmxhdHNpZGVkPSJmYWxzZSIKICAgICBpbmtzY2FwZTpyb3VuZGVkPSIwIgogICAgIGlua3NjYXBlOnJhbmRvbWl6ZWQ9IjAiCiAgICAgZD0ibSAxMS45NzY2MjEsNS4zMDU3Njg4IDAuNTk4MTU0LDEuMDM2MDMzMSAwLjU5ODE1NCwxLjAzNjAzMyAtMS4xOTYzMDgsLTFlLTcgLTEuMTk2MzA4LDAgMC41OTgxNTQsLTEuMDM2MDMyOSB6IgogICAgIHRyYW5zZm9ybT0ibWF0cml4KDAsMi41MDc3MTU3LDIuNDEzMDUwNSwwLC05LjgwMzA4OCwtMTcuMDMzOTYpIgogICAgIGlua3NjYXBlOnRyYW5zZm9ybS1jZW50ZXIteD0iMC44MzMzMzI2OCIgLz4KICA8cGF0aAogICAgIHNvZGlwb2RpOnR5cGU9InN0YXIiCiAgICAgc3R5bGU9Im9wYWNpdHk6MTtmaWxsOiMwMDAwMDA7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOmV2ZW5vZGQ7c3Ryb2tlOm5vbmU7c3Ryb2tlLXdpZHRoOjE7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLWRhc2hvZmZzZXQ6MDtzdHJva2Utb3BhY2l0eToxIgogICAgIGlkPSJwYXRoNDI5My02LTUtNyIKICAgICBzb2RpcG9kaTpzaWRlcz0iMyIKICAgICBzb2RpcG9kaTpjeD0iMTEuOTc2NjIxIgogICAgIHNvZGlwb2RpOmN5PSI2LjY4NzE0NjIiCiAgICAgc29kaXBvZGk6cjE9IjEuMzgxMzc3MyIKICAgICBzb2RpcG9kaTpyMj0iMC42OTA2ODg2MSIKICAgICBzb2RpcG9kaTphcmcxPSItMS41NzA3OTYzIgogICAgIHNvZGlwb2RpOmFyZzI9Ii0wLjUyMzU5ODc4IgogICAgIGlua3NjYXBlOmZsYXRzaWRlZD0iZmFsc2UiCiAgICAgaW5rc2NhcGU6cm91bmRlZD0iMCIKICAgICBpbmtzY2FwZTpyYW5kb21pemVkPSIwIgogICAgIGQ9Im0gMTEuOTc2NjIxLDUuMzA1NzY4OCAwLjU5ODE1NCwxLjAzNjAzMzEgMC41OTgxNTQsMS4wMzYwMzMgLTEuMTk2MzA4LC0xZS03IC0xLjE5NjMwOCwwIDAuNTk4MTU0LC0xLjAzNjAzMjkgeiIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLDIuNTA3NzE1NywtMi40MTMwNTA1LDAsMzUuODAzMDg4LC0xNy4wMzM5NikiCiAgICAgaW5rc2NhcGU6dHJhbnNmb3JtLWNlbnRlci14PSItMC44MzMzMzIzNCIgLz4KPC9zdmc+Cg=="
  var svgHorizontal = "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjwhLS0gQ3JlYXRlZCB3aXRoIElua3NjYXBlIChodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy8pIC0tPgoKPHN2ZwogICB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iCiAgIHhtbG5zOmNjPSJodHRwOi8vY3JlYXRpdmVjb21tb25zLm9yZy9ucyMiCiAgIHhtbG5zOnJkZj0iaHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyIKICAgeG1sbnM6c3ZnPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIKICAgeG1sbnM6c29kaXBvZGk9Imh0dHA6Ly9zb2RpcG9kaS5zb3VyY2Vmb3JnZS5uZXQvRFREL3NvZGlwb2RpLTAuZHRkIgogICB4bWxuczppbmtzY2FwZT0iaHR0cDovL3d3dy5pbmtzY2FwZS5vcmcvbmFtZXNwYWNlcy9pbmtzY2FwZSIKICAgaWQ9InN2ZzIiCiAgIHZlcnNpb249IjEuMSIKICAgaW5rc2NhcGU6dmVyc2lvbj0iMC45MSByMTM3MjUiCiAgIHdpZHRoPSIyNiIKICAgaGVpZ2h0PSIyNiIKICAgdmlld0JveD0iMCAwIDI2IDI2IgogICBzb2RpcG9kaTpkb2NuYW1lPSJob3Jpem9udGFsLnN2ZyI+CiAgPG1ldGFkYXRhCiAgICAgaWQ9Im1ldGFkYXRhOCI+CiAgICA8cmRmOlJERj4KICAgICAgPGNjOldvcmsKICAgICAgICAgcmRmOmFib3V0PSIiPgogICAgICAgIDxkYzpmb3JtYXQ+aW1hZ2Uvc3ZnK3htbDwvZGM6Zm9ybWF0PgogICAgICAgIDxkYzp0eXBlCiAgICAgICAgICAgcmRmOnJlc291cmNlPSJodHRwOi8vcHVybC5vcmcvZGMvZGNtaXR5cGUvU3RpbGxJbWFnZSIgLz4KICAgICAgICA8ZGM6dGl0bGU+PC9kYzp0aXRsZT4KICAgICAgPC9jYzpXb3JrPgogICAgPC9yZGY6UkRGPgogIDwvbWV0YWRhdGE+CiAgPGRlZnMKICAgICBpZD0iZGVmczYiPgogICAgPGxpbmVhckdyYWRpZW50CiAgICAgICBpbmtzY2FwZTpjb2xsZWN0PSJhbHdheXMiCiAgICAgICBpZD0ibGluZWFyR3JhZGllbnQ2NjYzIj4KICAgICAgPHN0b3AKICAgICAgICAgc3R5bGU9InN0b3AtY29sb3I6I2VhZDBjZjtzdG9wLW9wYWNpdHk6MSIKICAgICAgICAgb2Zmc2V0PSIwIgogICAgICAgICBpZD0ic3RvcDY2NjUiIC8+CiAgICAgIDxzdG9wCiAgICAgICAgIHN0eWxlPSJzdG9wLWNvbG9yOiM3Njc2NzY7c3RvcC1vcGFjaXR5OjEiCiAgICAgICAgIG9mZnNldD0iMSIKICAgICAgICAgaWQ9InN0b3A2NjY3IiAvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICAgIDxsaW5lYXJHcmFkaWVudAogICAgICAgaW5rc2NhcGU6Y29sbGVjdD0iYWx3YXlzIgogICAgICAgaWQ9ImxpbmVhckdyYWRpZW50NDU0NSI+CiAgICAgIDxzdG9wCiAgICAgICAgIHN0eWxlPSJzdG9wLWNvbG9yOiNmZmZmZmY7c3RvcC1vcGFjaXR5OjEiCiAgICAgICAgIG9mZnNldD0iMCIKICAgICAgICAgaWQ9InN0b3A0NTQ3IiAvPgogICAgICA8c3RvcAogICAgICAgICBzdHlsZT0ic3RvcC1jb2xvcjojZTNkOWQzO3N0b3Atb3BhY2l0eToxIgogICAgICAgICBvZmZzZXQ9IjEiCiAgICAgICAgIGlkPSJzdG9wNDU0OSIgLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgICA8cmFkaWFsR3JhZGllbnQKICAgICAgIGlua3NjYXBlOmNvbGxlY3Q9ImFsd2F5cyIKICAgICAgIHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQ1NDUiCiAgICAgICBpZD0icmFkaWFsR3JhZGllbnQ0NTUxIgogICAgICAgY3g9IjExLjI1NDI5MiIKICAgICAgIGN5PSIxMS41Njk4MzciCiAgICAgICBmeD0iMTEuMjU0MjkyIgogICAgICAgZnk9IjExLjU2OTgzNyIKICAgICAgIHI9IjEzIgogICAgICAgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBncmFkaWVudFRyYW5zZm9ybT0ibWF0cml4KDEuODAwODEwNCwwLDAsMS44MDA4MTA0LC05LjM5MTg0NTksLTkuNTg1MDgyNikiIC8+CiAgICA8bGluZWFyR3JhZGllbnQKICAgICAgIGlua3NjYXBlOmNvbGxlY3Q9ImFsd2F5cyIKICAgICAgIHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDY2NjMiCiAgICAgICBpZD0ibGluZWFyR3JhZGllbnQ2NjY5IgogICAgICAgeDE9IjMuNSIKICAgICAgIHkxPSIzLjc1IgogICAgICAgeDI9IjIyLjI1IgogICAgICAgeTI9IjIyIgogICAgICAgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+CiAgPC9kZWZzPgogIDxzb2RpcG9kaTpuYW1lZHZpZXcKICAgICBwYWdlY29sb3I9IiNjOTE1MTUiCiAgICAgYm9yZGVyY29sb3I9IiM2NjY2NjYiCiAgICAgYm9yZGVyb3BhY2l0eT0iMSIKICAgICBvYmplY3R0b2xlcmFuY2U9IjEwIgogICAgIGdyaWR0b2xlcmFuY2U9IjEwIgogICAgIGd1aWRldG9sZXJhbmNlPSIxMCIKICAgICBpbmtzY2FwZTpwYWdlb3BhY2l0eT0iMCIKICAgICBpbmtzY2FwZTpwYWdlc2hhZG93PSIyIgogICAgIGlua3NjYXBlOndpbmRvdy13aWR0aD0iMTQyOCIKICAgICBpbmtzY2FwZTp3aW5kb3ctaGVpZ2h0PSI4NzYiCiAgICAgaWQ9Im5hbWVkdmlldzQiCiAgICAgc2hvd2dyaWQ9ImZhbHNlIgogICAgIGZpdC1tYXJnaW4tdG9wPSIwIgogICAgIGZpdC1tYXJnaW4tbGVmdD0iMCIKICAgICBmaXQtbWFyZ2luLXJpZ2h0PSIwIgogICAgIGZpdC1tYXJnaW4tYm90dG9tPSIwIgogICAgIGlua3NjYXBlOnpvb209IjgiCiAgICAgaW5rc2NhcGU6Y3g9IjUuMzEwMDEzIgogICAgIGlua3NjYXBlOmN5PSIyMC4zMTU3NzEiCiAgICAgaW5rc2NhcGU6d2luZG93LXg9IjQ3IgogICAgIGlua3NjYXBlOndpbmRvdy15PSI0IgogICAgIGlua3NjYXBlOndpbmRvdy1tYXhpbWl6ZWQ9IjAiCiAgICAgaW5rc2NhcGU6Y3VycmVudC1sYXllcj0ic3ZnMiIKICAgICBib3JkZXJsYXllcj0iZmFsc2UiIC8+CiAgPGNpcmNsZQogICAgIHN0eWxlPSJvcGFjaXR5OjE7ZmlsbDp1cmwoI3JhZGlhbEdyYWRpZW50NDU1MSk7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOmV2ZW5vZGQ7c3Ryb2tlOnVybCgjbGluZWFyR3JhZGllbnQ2NjY5KTtzdHJva2Utd2lkdGg6MTtzdHJva2UtbWl0ZXJsaW1pdDo0O3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2UtZGFzaG9mZnNldDowO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgaWQ9InBhdGg0MjM0IgogICAgIGN4PSIxMyIKICAgICBjeT0iMTMiCiAgICAgcj0iMTIuNSIgLz4KICA8Y2lyY2xlCiAgICAgc3R5bGU9Im9wYWNpdHk6MTtmaWxsOiMwMDAwMDA7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOmV2ZW5vZGQ7c3Ryb2tlOm5vbmU7c3Ryb2tlLXdpZHRoOjAuNzYzMTA4MzE7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLWRhc2hvZmZzZXQ6MDtzdHJva2Utb3BhY2l0eToxIgogICAgIGlkPSJwYXRoNDI1NSIKICAgICBjeD0iMTMiCiAgICAgY3k9IjEzIgogICAgIHI9IjIiIC8+CiAgPHBhdGgKICAgICBzb2RpcG9kaTp0eXBlPSJzdGFyIgogICAgIHN0eWxlPSJvcGFjaXR5OjE7ZmlsbDojMDAwMDAwO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lO3N0cm9rZS13aWR0aDoxO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1kYXNob2Zmc2V0OjA7c3Ryb2tlLW9wYWNpdHk6MSIKICAgICBpZD0icGF0aDQyOTMtNi01IgogICAgIHNvZGlwb2RpOnNpZGVzPSIzIgogICAgIHNvZGlwb2RpOmN4PSIxMS45NzY2MjEiCiAgICAgc29kaXBvZGk6Y3k9IjYuNjg3MTQ2MiIKICAgICBzb2RpcG9kaTpyMT0iMS4zODEzNzczIgogICAgIHNvZGlwb2RpOnIyPSIwLjY5MDY4ODYxIgogICAgIHNvZGlwb2RpOmFyZzE9Ii0xLjU3MDc5NjMiCiAgICAgc29kaXBvZGk6YXJnMj0iLTAuNTIzNTk4NzgiCiAgICAgaW5rc2NhcGU6ZmxhdHNpZGVkPSJmYWxzZSIKICAgICBpbmtzY2FwZTpyb3VuZGVkPSIwIgogICAgIGlua3NjYXBlOnJhbmRvbWl6ZWQ9IjAiCiAgICAgZD0ibSAxMS45NzY2MjEsNS4zMDU3Njg4IDAuNTk4MTU0LDEuMDM2MDMzMSAwLjU5ODE1NCwxLjAzNjAzMyAtMS4xOTYzMDgsLTFlLTcgLTEuMTk2MzA4LDAgMC41OTgxNTQsLTEuMDM2MDMyOSB6IgogICAgIHRyYW5zZm9ybT0ibWF0cml4KDAsMi41MDc3MTU3LDIuNDEzMDUwNSwwLC05LjgwMzA4OCwtMTcuMDMzOTYpIgogICAgIGlua3NjYXBlOnRyYW5zZm9ybS1jZW50ZXIteD0iMC44MzMzMzI2OCIgLz4KICA8cGF0aAogICAgIHNvZGlwb2RpOnR5cGU9InN0YXIiCiAgICAgc3R5bGU9Im9wYWNpdHk6MTtmaWxsOiMwMDAwMDA7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOmV2ZW5vZGQ7c3Ryb2tlOm5vbmU7c3Ryb2tlLXdpZHRoOjE7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLWRhc2hvZmZzZXQ6MDtzdHJva2Utb3BhY2l0eToxIgogICAgIGlkPSJwYXRoNDI5My02LTUtNyIKICAgICBzb2RpcG9kaTpzaWRlcz0iMyIKICAgICBzb2RpcG9kaTpjeD0iMTEuOTc2NjIxIgogICAgIHNvZGlwb2RpOmN5PSI2LjY4NzE0NjIiCiAgICAgc29kaXBvZGk6cjE9IjEuMzgxMzc3MyIKICAgICBzb2RpcG9kaTpyMj0iMC42OTA2ODg2MSIKICAgICBzb2RpcG9kaTphcmcxPSItMS41NzA3OTYzIgogICAgIHNvZGlwb2RpOmFyZzI9Ii0wLjUyMzU5ODc4IgogICAgIGlua3NjYXBlOmZsYXRzaWRlZD0iZmFsc2UiCiAgICAgaW5rc2NhcGU6cm91bmRlZD0iMCIKICAgICBpbmtzY2FwZTpyYW5kb21pemVkPSIwIgogICAgIGQ9Im0gMTEuOTc2NjIxLDUuMzA1NzY4OCAwLjU5ODE1NCwxLjAzNjAzMzEgMC41OTgxNTQsMS4wMzYwMzMgLTEuMTk2MzA4LC0xZS03IC0xLjE5NjMwOCwwIDAuNTk4MTU0LC0xLjAzNjAzMjkgeiIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLDIuNTA3NzE1NywtMi40MTMwNTA1LDAsMzUuODAzMDg4LC0xNy4wMzM5NikiCiAgICAgaW5rc2NhcGU6dHJhbnNmb3JtLWNlbnRlci14PSItMC44MzMzMzIzNCIgLz4KPC9zdmc+Cg=="
  var svgVertical   = "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjwhLS0gQ3JlYXRlZCB3aXRoIElua3NjYXBlIChodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy8pIC0tPgoKPHN2ZwogICB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iCiAgIHhtbG5zOmNjPSJodHRwOi8vY3JlYXRpdmVjb21tb25zLm9yZy9ucyMiCiAgIHhtbG5zOnJkZj0iaHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyIKICAgeG1sbnM6c3ZnPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIKICAgeG1sbnM6c29kaXBvZGk9Imh0dHA6Ly9zb2RpcG9kaS5zb3VyY2Vmb3JnZS5uZXQvRFREL3NvZGlwb2RpLTAuZHRkIgogICB4bWxuczppbmtzY2FwZT0iaHR0cDovL3d3dy5pbmtzY2FwZS5vcmcvbmFtZXNwYWNlcy9pbmtzY2FwZSIKICAgaWQ9InN2ZzIiCiAgIHZlcnNpb249IjEuMSIKICAgaW5rc2NhcGU6dmVyc2lvbj0iMC45MSByMTM3MjUiCiAgIHdpZHRoPSIyNiIKICAgaGVpZ2h0PSIyNiIKICAgdmlld0JveD0iMCAwIDI2IDI2IgogICBzb2RpcG9kaTpkb2NuYW1lPSJ2ZXJ0aWNhbC5zdmciPgogIDxtZXRhZGF0YQogICAgIGlkPSJtZXRhZGF0YTgiPgogICAgPHJkZjpSREY+CiAgICAgIDxjYzpXb3JrCiAgICAgICAgIHJkZjphYm91dD0iIj4KICAgICAgICA8ZGM6Zm9ybWF0PmltYWdlL3N2Zyt4bWw8L2RjOmZvcm1hdD4KICAgICAgICA8ZGM6dHlwZQogICAgICAgICAgIHJkZjpyZXNvdXJjZT0iaHR0cDovL3B1cmwub3JnL2RjL2RjbWl0eXBlL1N0aWxsSW1hZ2UiIC8+CiAgICAgICAgPGRjOnRpdGxlPjwvZGM6dGl0bGU+CiAgICAgIDwvY2M6V29yaz4KICAgIDwvcmRmOlJERj4KICA8L21ldGFkYXRhPgogIDxkZWZzCiAgICAgaWQ9ImRlZnM2Ij4KICAgIDxsaW5lYXJHcmFkaWVudAogICAgICAgaW5rc2NhcGU6Y29sbGVjdD0iYWx3YXlzIgogICAgICAgaWQ9ImxpbmVhckdyYWRpZW50NjY2MyI+CiAgICAgIDxzdG9wCiAgICAgICAgIHN0eWxlPSJzdG9wLWNvbG9yOiNlYWQwY2Y7c3RvcC1vcGFjaXR5OjEiCiAgICAgICAgIG9mZnNldD0iMCIKICAgICAgICAgaWQ9InN0b3A2NjY1IiAvPgogICAgICA8c3RvcAogICAgICAgICBzdHlsZT0ic3RvcC1jb2xvcjojNzY3Njc2O3N0b3Atb3BhY2l0eToxIgogICAgICAgICBvZmZzZXQ9IjEiCiAgICAgICAgIGlkPSJzdG9wNjY2NyIgLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgICA8bGluZWFyR3JhZGllbnQKICAgICAgIGlua3NjYXBlOmNvbGxlY3Q9ImFsd2F5cyIKICAgICAgIGlkPSJsaW5lYXJHcmFkaWVudDQ1NDUiPgogICAgICA8c3RvcAogICAgICAgICBzdHlsZT0ic3RvcC1jb2xvcjojZmZmZmZmO3N0b3Atb3BhY2l0eToxIgogICAgICAgICBvZmZzZXQ9IjAiCiAgICAgICAgIGlkPSJzdG9wNDU0NyIgLz4KICAgICAgPHN0b3AKICAgICAgICAgc3R5bGU9InN0b3AtY29sb3I6I2UzZDlkMztzdG9wLW9wYWNpdHk6MSIKICAgICAgICAgb2Zmc2V0PSIxIgogICAgICAgICBpZD0ic3RvcDQ1NDkiIC8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogICAgPHJhZGlhbEdyYWRpZW50CiAgICAgICBpbmtzY2FwZTpjb2xsZWN0PSJhbHdheXMiCiAgICAgICB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0NTQ1IgogICAgICAgaWQ9InJhZGlhbEdyYWRpZW50NDU1MSIKICAgICAgIGN4PSIxMS4yNTQyOTIiCiAgICAgICBjeT0iMTEuNTY5ODM3IgogICAgICAgZng9IjExLjI1NDI5MiIKICAgICAgIGZ5PSIxMS41Njk4MzciCiAgICAgICByPSIxMyIKICAgICAgIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIgogICAgICAgZ3JhZGllbnRUcmFuc2Zvcm09Im1hdHJpeCgxLjgwMDgxMDQsMCwwLDEuODAwODEwNCwtOS4zOTE4NDU5LC05LjU4NTA4MjYpIiAvPgogICAgPGxpbmVhckdyYWRpZW50CiAgICAgICBpbmtzY2FwZTpjb2xsZWN0PSJhbHdheXMiCiAgICAgICB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ2NjYzIgogICAgICAgaWQ9ImxpbmVhckdyYWRpZW50NjY2OSIKICAgICAgIHgxPSIzLjUiCiAgICAgICB5MT0iMy43NSIKICAgICAgIHgyPSIyMi4yNSIKICAgICAgIHkyPSIyMiIKICAgICAgIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPgogIDwvZGVmcz4KICA8c29kaXBvZGk6bmFtZWR2aWV3CiAgICAgcGFnZWNvbG9yPSIjYzkxNTE1IgogICAgIGJvcmRlcmNvbG9yPSIjNjY2NjY2IgogICAgIGJvcmRlcm9wYWNpdHk9IjEiCiAgICAgb2JqZWN0dG9sZXJhbmNlPSIxMCIKICAgICBncmlkdG9sZXJhbmNlPSIxMCIKICAgICBndWlkZXRvbGVyYW5jZT0iMTAiCiAgICAgaW5rc2NhcGU6cGFnZW9wYWNpdHk9IjAiCiAgICAgaW5rc2NhcGU6cGFnZXNoYWRvdz0iMiIKICAgICBpbmtzY2FwZTp3aW5kb3ctd2lkdGg9IjE0MjgiCiAgICAgaW5rc2NhcGU6d2luZG93LWhlaWdodD0iODc2IgogICAgIGlkPSJuYW1lZHZpZXc0IgogICAgIHNob3dncmlkPSJmYWxzZSIKICAgICBmaXQtbWFyZ2luLXRvcD0iMCIKICAgICBmaXQtbWFyZ2luLWxlZnQ9IjAiCiAgICAgZml0LW1hcmdpbi1yaWdodD0iMCIKICAgICBmaXQtbWFyZ2luLWJvdHRvbT0iMCIKICAgICBpbmtzY2FwZTp6b29tPSI4IgogICAgIGlua3NjYXBlOmN4PSI1LjMxMDAxMyIKICAgICBpbmtzY2FwZTpjeT0iMjAuMzE1NzcxIgogICAgIGlua3NjYXBlOndpbmRvdy14PSI0NyIKICAgICBpbmtzY2FwZTp3aW5kb3cteT0iNCIKICAgICBpbmtzY2FwZTp3aW5kb3ctbWF4aW1pemVkPSIwIgogICAgIGlua3NjYXBlOmN1cnJlbnQtbGF5ZXI9InN2ZzIiCiAgICAgYm9yZGVybGF5ZXI9ImZhbHNlIiAvPgogIDxjaXJjbGUKICAgICBzdHlsZT0ib3BhY2l0eToxO2ZpbGw6dXJsKCNyYWRpYWxHcmFkaWVudDQ1NTEpO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTp1cmwoI2xpbmVhckdyYWRpZW50NjY2OSk7c3Ryb2tlLXdpZHRoOjE7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLWRhc2hvZmZzZXQ6MDtzdHJva2Utb3BhY2l0eToxIgogICAgIGlkPSJwYXRoNDIzNCIKICAgICBjeD0iMTMiCiAgICAgY3k9IjEzIgogICAgIHI9IjEyLjUiIC8+CiAgPGNpcmNsZQogICAgIHN0eWxlPSJvcGFjaXR5OjE7ZmlsbDojMDAwMDAwO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lO3N0cm9rZS13aWR0aDowLjc2MzEwODMxO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1kYXNob2Zmc2V0OjA7c3Ryb2tlLW9wYWNpdHk6MSIKICAgICBpZD0icGF0aDQyNTUiCiAgICAgY3g9IjEzIgogICAgIGN5PSIxMyIKICAgICByPSIyIiAvPgogIDxwYXRoCiAgICAgc29kaXBvZGk6dHlwZT0ic3RhciIKICAgICBzdHlsZT0ib3BhY2l0eToxO2ZpbGw6IzAwMDAwMDtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6ZXZlbm9kZDtzdHJva2U6bm9uZTtzdHJva2Utd2lkdGg6MTtzdHJva2UtbWl0ZXJsaW1pdDo0O3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2UtZGFzaG9mZnNldDowO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgaWQ9InBhdGg0MjkzIgogICAgIHNvZGlwb2RpOnNpZGVzPSIzIgogICAgIHNvZGlwb2RpOmN4PSIxMS45NzY2MjEiCiAgICAgc29kaXBvZGk6Y3k9IjYuNjg3MTQ2MiIKICAgICBzb2RpcG9kaTpyMT0iMS4zODEzNzczIgogICAgIHNvZGlwb2RpOnIyPSIwLjY5MDY4ODYxIgogICAgIHNvZGlwb2RpOmFyZzE9Ii0xLjU3MDc5NjMiCiAgICAgc29kaXBvZGk6YXJnMj0iLTAuNTIzNTk4NzgiCiAgICAgaW5rc2NhcGU6ZmxhdHNpZGVkPSJmYWxzZSIKICAgICBpbmtzY2FwZTpyb3VuZGVkPSIwIgogICAgIGlua3NjYXBlOnJhbmRvbWl6ZWQ9IjAiCiAgICAgZD0ibSAxMS45NzY2MjEsNS4zMDU3Njg4IDAuNTk4MTU0LDEuMDM2MDMzMSAwLjU5ODE1NCwxLjAzNjAzMyAtMS4xOTYzMDgsLTFlLTcgLTEuMTk2MzA4LDAgMC41OTgxNTQsLTEuMDM2MDMyOSB6IgogICAgIGlua3NjYXBlOnRyYW5zZm9ybS1jZW50ZXIteT0iLTAuODMzMzMyOTUiCiAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMi41MDc3MTU3LDAsMCwyLjQxMzA1MDUsLTE3LjAzMzk2LC05LjgwMzA4OCkiIC8+CiAgPHBhdGgKICAgICBzb2RpcG9kaTp0eXBlPSJzdGFyIgogICAgIHN0eWxlPSJvcGFjaXR5OjE7ZmlsbDojMDAwMDAwO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lO3N0cm9rZS13aWR0aDoxO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1kYXNob2Zmc2V0OjA7c3Ryb2tlLW9wYWNpdHk6MSIKICAgICBpZD0icGF0aDQyOTMtNiIKICAgICBzb2RpcG9kaTpzaWRlcz0iMyIKICAgICBzb2RpcG9kaTpjeD0iMTEuOTc2NjIxIgogICAgIHNvZGlwb2RpOmN5PSI2LjY4NzE0NjIiCiAgICAgc29kaXBvZGk6cjE9IjEuMzgxMzc3MyIKICAgICBzb2RpcG9kaTpyMj0iMC42OTA2ODg2MSIKICAgICBzb2RpcG9kaTphcmcxPSItMS41NzA3OTYzIgogICAgIHNvZGlwb2RpOmFyZzI9Ii0wLjUyMzU5ODc4IgogICAgIGlua3NjYXBlOmZsYXRzaWRlZD0iZmFsc2UiCiAgICAgaW5rc2NhcGU6cm91bmRlZD0iMCIKICAgICBpbmtzY2FwZTpyYW5kb21pemVkPSIwIgogICAgIGQ9Im0gMTEuOTc2NjIxLDUuMzA1NzY4OCAwLjU5ODE1NCwxLjAzNjAzMzEgMC41OTgxNTQsMS4wMzYwMzMgLTEuMTk2MzA4LC0xZS03IC0xLjE5NjMwOCwwIDAuNTk4MTU0LC0xLjAzNjAzMjkgeiIKICAgICBpbmtzY2FwZTp0cmFuc2Zvcm0tY2VudGVyLXk9IjAuODMzMzMyNzEiCiAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMi41MDc3MTU3LDAsMCwtMi40MTMwNTA1LC0xNy4wMzM5NiwzNS44MDMwODgpIiAvPgo8L3N2Zz4K"

  function image(o) {
    if (o.width && o.height) {
      return svgBoth
    } else if (o.width) {
      return svgHorizontal
    } else {
      return svgVertical
    }
  }

  function direction(x, y) {
    var angle = math.angle(x, y)
    if (angle < 30 || angle >= 330) {
      return "e-resize"
    } else if (angle < 60) {
      return "se-resize"
    } else if (angle < 120) {
      return "s-resize"
    } else if (angle < 150) {
      return "sw-resize"
    } else if (angle < 210) {
      return "w-resize"
    } else if (angle < 240) {
      return "nw-resize"
    } else if (angle < 300) {
      return "n-resize"
    } else {
      return "ne-resize"
    }
  }


  var state = {
    timeout: null,

    oldX: null,
    oldY: null,

    dirX: 0,
    dirY: 0,

    click: false,
    scrolling: false
  }

  var htmlNamespace = "http://www.w3.org/1999/xhtml"

  var htmlNode = document.documentElement

  // This is needed to support SVG
  var bodyNode = (document.body
                   ? document.body
                   : htmlNode)

  // The timer that does the actual scrolling; must be very fast so that the scrolling is smooth
  function startCycle(elem, scroller, root) {
    // This is needed to support SVG
    var scrollX = (root ? window.scrollX : scroller.scrollLeft)
      , scrollY = (root ? window.scrollY : scroller.scrollTop)

    function loop() {
      state.timeout = requestAnimationFrame(loop)

      var scrollWidth  = scroller.scrollWidth  - elem.clientWidth
        , scrollHeight = scroller.scrollHeight - elem.clientHeight

      scrollX += state.dirX
      scrollY += state.dirY

      if (scrollX < 0) {
        scrollX = 0

      } else if (scrollX > scrollWidth) {
        scrollX = scrollWidth
      }

      if (scrollY < 0) {
        scrollY = 0

      } else if (scrollY > scrollHeight) {
        scrollY = scrollHeight
      }

      // This is needed to support SVG
      if (root) {
        // This triggers a reflow
        window.scroll(scrollX, scrollY);

      } else {
        // This triggers a reflow
        scroller.scrollLeft = scrollX
        scroller.scrollTop  = scrollY
      }
    }

    loop();
  }


  function shouldSticky(x, y) {
    return options["stickyScroll"] && /*state.stickyScroll && */math.hypot(x, y) < options["dragThreshold"]
  }

  function scale(value) {
    var speed = options["moveSpeed"]
    return value / (speed === 0 ? 1 : speed)
  }


  // This is needed to make AutoScroll work in SVG documents
  var outer = document.createElementNS(htmlNamespace, "auto-scroll")

  var shadow = outer.attachShadow({ mode: "closed" })

  // This is needed to make AutoScroll work in SVG documents
  var inner = document.createElementNS(htmlNamespace, "div")
  // TODO hack to make it so that Chrome doesn't repaint when scrolling
  inner.style.setProperty("transform", "translateZ(0)")
  inner.style.setProperty("display", "none")
  inner.style.setProperty("position", "fixed")
  inner.style.setProperty("left", "0px")
  inner.style.setProperty("top", "0px")
  inner.style.setProperty("width", "100%")
  inner.style.setProperty("height", "100%")
  inner.style.setProperty("z-index", "2147483647") // 32-bit signed int
  inner.style.setProperty("background-repeat", "no-repeat")

  shadow.appendChild(inner)

  function mousewheel(event) {
    // TODO is this a good idea ?
    stopEvent(event, true)
  }

  function mousemove(event) {
    // TODO is this a good idea ?
    stopEvent(event, true)

    var x = event.clientX - state.oldX,
        y = event.clientY - state.oldY

    if (math.hypot(x, y) > options["moveThreshold"]) {
      //state.stickyScroll = false;

      inner.style.setProperty("cursor", direction(x, y))

      // 10 = 5
      // 5  = 10
      // 1  = 50
      if (options["sameSpeed"]) {
        x = math.max(x, 1) * 50
        //(Options.get("moveSpeed") * 0.04);
        y = math.max(y, 1) * 50
        //(Options.get("moveSpeed") * 0.04);
      }

      x = scale(x)
      y = scale(y)

      if (options["shouldCap"]) {
        x = math.max(x, options["capSpeed"])
        y = math.max(y, options["capSpeed"])
      }

      state.dirX = x
      state.dirY = y

    } else {
      normalCursor()

      state.dirX = 0
      state.dirY = 0
    }
  }

  function mouseup(event) {
    // TODO is this a good idea ?
    stopEvent(event, true)

    var x = event.clientX - state.oldX,
        y = event.clientY - state.oldY

    if (state.click || !shouldSticky(x, y)) {
      unclick()
    } else {
      state.click = true
    }
  }

  function unclick() {
    cancelAnimationFrame(state.timeout)
    state.timeout = null

    removeEventListener("wheel", mousewheel, true)
    removeEventListener("mousemove", mousemove, true)
    removeEventListener("mouseup", mouseup, true)

    normalCursor()

    inner.style.removeProperty("background-image")
    inner.style.removeProperty("background-position")
    inner.style.setProperty("display", "none")

    state.oldX = null
    state.oldY = null

    state.dirX = 0
    state.dirY = 0

    state.click = false
    state.scrolling = false

    if (outer.parentNode) {
      outer.parentNode.removeChild(outer)
    }
  }

  function normalCursor() {
    inner.style.removeProperty("cursor")
  }

  function show(o, x, y) {
    state.scrolling = true
    state.oldX = x
    state.oldY = y

    if (!outer.parentNode) {
      htmlNode.appendChild(outer)
    }

    startCycle(o.element, o.scroller, o.root)

    addEventListener("wheel", mousewheel, true)
    addEventListener("mousemove", mousemove, true)
    addEventListener("mouseup", mouseup, true)

    inner.style.setProperty("background-image", "url(\"" + image(o) + "\")")
    inner.style.setProperty("background-position", (x - 13) + "px " +
                                                   (y - 13) + "px")

    inner.style.removeProperty("display")
  }


  function isInvalid(elem) {
    return elem.isContentEditable ||
           (elem.localName === "a" && elem.href) ||
           (elem.localName === "area" && elem.href) ||
           (elem.localName === "textarea" && isEditableText(elem)) ||
           (elem.localName === "input" && isEditableText(elem));
  }

  function isEditableText(elem) {
    return !(elem.disabled || elem.readOnly);
  }

  function isValid(elem) {
    if (options["scrollOnLinks"]) {
      return true

    } else {
      while (true) {
        if (elem == null) {
          // TODO is this correct ?
          return false

        } else if (elem === document ||
                   elem === htmlNode ||
                   elem === bodyNode) {
          return true

        // TODO better check for this
        } else if (elem.host) {
          elem = elem.host

        } else if (isInvalid(elem)) {
          return false

        } else {
          elem = elem.parentNode
        }
      }
    }
  }


  function canScroll(style) {
    return style === "auto" || style === "scroll"
  }

  /**
   * Shows scrollbar:
   *   <html>   <body>
   *   visible  visible
   *   visible  auto
   *   visible  scroll
   *   auto     visible
   *   auto     auto
   *   auto     scroll
   *   auto     hidden
   *   scroll   visible
   *   scroll   auto
   *   scroll   scroll
   *   scroll   hidden
   *
   * Does not show scrollbar:
   *   <html>   <body>
   *   visible  hidden
   *   hidden   visible
   *   hidden   auto
   *   hidden   scroll
   *   hidden   hidden
   */
  function canScrollTop(html, body) {
    switch (html) {
    case "visible":
      return body !== "hidden";

    case "auto":
    case "scroll":
      return true;

    default:
      return false;
    }
  }


  // TODO this isn't quite correct, but it's close enough
  function findScrollTop(element) {
    var scroller = (document.scrollingElement
                     ? document.scrollingElement
                     : bodyNode)

    var htmlStyle = getComputedStyle(htmlNode)
    var bodyStyle = getComputedStyle(bodyNode)

    var width = canScrollTop(htmlStyle.overflowX, bodyStyle.overflowX) &&
                scroller.scrollWidth > element.clientWidth

    var height = canScrollTop(htmlStyle.overflowY, bodyStyle.overflowY) &&
                 scroller.scrollHeight > element.clientHeight

    if (width || height) {
      return {
        element:  element,
        scroller: scroller,
        width:    width,
        height:   height,
        root:     true
      };

    } else {
      return null;
    }
  }

  function findScrollNormal(elem) {
    var style = getComputedStyle(elem)

    var width = canScroll(style.overflowX) &&
                elem.scrollWidth > elem.clientWidth

    var height = canScroll(style.overflowY) &&
                 elem.scrollHeight > elem.clientHeight

    if (width || height) {
      return {
        element:  elem,
        scroller: elem,
        width:    width,
        height:   height,
        root:     false
      }

    } else {
      return null
    }
  }

  // TODO this should handle the case where <body> has its own scrollbar (separate from the viewport's scrollbar)
  function findScroll(elem) {
    if (options["innerScroll"]) {
      while (elem !== document &&
             elem !== htmlNode &&
             elem !== bodyNode) {
        // TODO is this correct ?
        if (elem == null) {
          return null

        // TODO better check for this
        } else if (elem.host) {
          elem = elem.host

        } else {
          var x = findScrollNormal(elem)
          
          if (x === null) {
            elem = elem.parentNode

          } else {
            return x
          }
        }
      }
    }

    // TODO hack needed to work around non-spec-compliant versions of Chrome
    //      https://code.google.com/p/chromium/issues/detail?id=157855
    if (document.compatMode === "CSS1Compat") {
      return findScrollTop(htmlNode);

    } else {
      return findScrollTop(bodyNode);
    }
  }

  function stopEvent(e, preventDefault) {
    e.stopImmediatePropagation()
    e.stopPropagation()

    if (preventDefault) {
      e.preventDefault()
    }
  }


  addEventListener("mousedown", function (e) {
    if (state.scrolling) {
      stopEvent(e, true)

    } else {
      var path = e.composedPath()
      // TODO use e.target instead of null ?
      var target = (path.length === 0 ? null : path[0])

      if (target != null &&
          ((e.button === 1 && options["middleClick"]) ||
           (e.button === 0 && (e.ctrlKey || e.metaKey) && options["ctrlClick"])) &&
          // Make sure the click is not on a scrollbar
          // TODO what about using middle click on the scrollbar of a non-<html> element ?
          e.clientX < htmlNode.clientWidth &&
          e.clientY < htmlNode.clientHeight &&
          isValid(target)) {

        var elem = findScroll(target)

        if (elem !== null) {
          stopEvent(e, true)
          show(elem, e.clientX, e.clientY)
        }
      }
    }
  }, true)
})
