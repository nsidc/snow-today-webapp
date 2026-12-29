# Snow Today Webapp

![Snow Today screenshot](doc/_images/snow-today-screenshot.png)

Enable users to browse daily snow variables in various regions (South-West US, maybe
eventually High Mountain Asia).

Depends on [Snow Today Webapp Server](https://github.com/nsidc/snow-today-webapp-server)
to function.

**WARNING: This software is currently in early development. Do not expect it to be
easily deployable.**


## Level of Support

This repository is not actively supported by NSIDC but we welcome issue submissions and
pull requests in order to foster community contribution.

See the [LICENSE](LICENSE) for details on permissions and warranties. Please contact
nsidc@nsidc.org for more information.


## Requirements

This package requires either Docker or the NPM environment described by `package.json`.


## Usage

Run from source:

```bash
docker compose up --build
```

Deploy latest version from UNPKG (replace `snow-today-webapp` in URLs with
`snow-today-webapp@X.Y.Z` to deploy a specific version):

```html
<div id="snow-today-webapp-appcontainer"></div>
...
<link rel="stylesheet"
      href="https://unpkg.com/@nsidc/snow-today-webapp/dist/main.css"
      type="text/css"></style>
<script src="https://unpkg.com/@nsidc/snow-today-webapp"></script>
```

To use a different data server without rebuilding the bundle, set
`data-api-url` on the container before loading the script:

```html
<div id="snow-today-webapp-appcontainer"
     data-api-url="https://integration.nsidc.org/api/snow-today/"></div>
```

The base URL can also be a path on the same origin, such as `/api/snow-today`.
A trailing slash is optional. A missing or blank value keeps the default
production server, or the same host on its default port when serving the app
on port 8080.

## Troubleshooting

* `unknown` type from `jotai-tanstack-query` objects: use `<0.8.2`
  (https://github.com/jotaijs/jotai-tanstack-query/issues/67)


## Credit

This software was developed by the National Snow and Ice Data Center with funding from
multiple sources.
