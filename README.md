### greenwheels

ERPNext Customisations for Green Wheels Transport and Contracting LLC

### Custom UI

Green Wheels includes a Vue 3 + Frappe UI frontend at `/greenwheels`.

**Development**

```bash
cd apps/greenwheels/frontend
yarn
yarn dev
```

Open `http://mysite.local:8080/greenwheels` (ensure bench is running and `ignore_csrf: 1` is set in site config for dev).

**Production build**

```bash
cd apps/greenwheels/frontend
yarn build
bench --site mysite.local clear-cache
```

Then open `http://mysite.local/greenwheels`.

### Installation

You can install this app using the [bench](https://github.com/frappe/bench) CLI:

```bash
cd $PATH_TO_YOUR_BENCH
bench get-app https://github.com/zedexel/greenwheels-erp
bench install-app greenwheels
```

### Contributing

This app uses `pre-commit` for code formatting and linting. Please [install pre-commit](https://pre-commit.com/#installation) and enable it for this repository:

```bash
cd apps/greenwheels
pre-commit install
```

Pre-commit is configured to use the following tools for checking and formatting your code:

- ruff
- eslint
- prettier
- pyupgrade

### License

mit
