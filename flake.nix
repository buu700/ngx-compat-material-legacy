{
  description = "Workspace toolchain for ngx-compat-material-legacy";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/34ab99075ac4f7e40cf037eef32cb1c360bb85e9";

  outputs = { self, nixpkgs }:
    let
      systems = [ "aarch64-linux" "x86_64-linux" ];
      forAllSystems = fn:
        nixpkgs.lib.genAttrs systems (system:
          fn (import nixpkgs { inherit system; }));
    in
    {
      # CI browser input is resolved through this same flake.lock-pinned nixpkgs.
      # This exposes only the pinned Chrome for Testing Chromium package.
      packages = forAllSystems (pkgs: {
        ci-chromium = pkgs.playwright-driver.browsers-chromium;
      });

      devShells = forAllSystems (pkgs:
        let
          sources = builtins.fromJSON (builtins.readFile ./nix/tool-sources.json);
          nodeSource = sources.node.${pkgs.stdenv.hostPlatform.system};
          pnpmSource = sources.pnpm.${pkgs.stdenv.hostPlatform.system};
          node = pkgs.stdenvNoCC.mkDerivation {
            pname = "nodejs";
            version = sources.node.version;
            src = pkgs.fetchurl {
              url = nodeSource.url;
              hash = nodeSource.hash;
            };
            nativeBuildInputs = [ pkgs.xz pkgs.gnutar ];
            dontUnpack = true;
            dontConfigure = true;
            dontBuild = true;
            dontFixup = true;
            installPhase = ''
              mkdir -p $out
              tar -xJf $src -C $out --strip-components=1
            '';
          };
          npm = pkgs.stdenvNoCC.mkDerivation {
            pname = "npm";
            version = sources.npm.version;
            src = pkgs.fetchurl {
              inherit (sources.npm) url hash;
            };
            nativeBuildInputs = [ pkgs.gzip pkgs.gnutar ];
            dontUnpack = true;
            dontConfigure = true;
            dontBuild = true;
            dontFixup = true;
            installPhase = ''
              mkdir -p $out/bin $out/lib/node_modules/npm
              tar -xzf $src -C $out/lib/node_modules/npm --strip-components=1
              ln -s ../lib/node_modules/npm/bin/npm-cli.js $out/bin/npm
              ln -s ../lib/node_modules/npm/bin/npx-cli.js $out/bin/npx
            '';
          };
          pnpm = pkgs.stdenvNoCC.mkDerivation {
            pname = "pnpm";
            version = sources.pnpm.version;
            src = pkgs.fetchurl {
              url = pnpmSource.url;
              hash = pnpmSource.hash;
            };
            nativeBuildInputs = [ pkgs.gzip pkgs.gnutar ];
            dontUnpack = true;
            dontConfigure = true;
            dontBuild = true;
            dontFixup = true;
            installPhase = ''
              mkdir -p $out/bin
              tar -xzf $src -C $out/bin --strip-components=1 package/pnpm
              chmod +x $out/bin/pnpm
            '';
          };
        in
        {
          default = pkgs.mkShell {
            name = "ngx-compat-material-legacy";
            NIX_NO_SELF_RPATH = "1";
            packages = [
              node
              npm
              pnpm
              pkgs.python3
              pkgs.git
              pkgs.bash
              pkgs.coreutils
              pkgs.findutils
              pkgs.ripgrep
              pkgs.gnugrep
              pkgs.gnused
              pkgs.gawk
              pkgs.curl
              pkgs.cacert
              pkgs.which
              # The owned browser lifecycle checker verifies listening sockets.
              pkgs.iproute2
            ];
            shellHook = ''
              export PNPM_HOME="$PWD/.cache/pnpm/bin"
              export PNPM_STORE_DIR="''${PNPM_STORE_DIR:-$PWD/.cache/pnpm/store-files}"
              mkdir -p "$PNPM_HOME" "$PNPM_STORE_DIR"
              export npm_config_store_dir="$PNPM_STORE_DIR"
              export COREPACK_ENABLE_DOWNLOAD_PROMPT=0
              export PATH="${npm}/bin:${node}/bin:${pnpm}/bin:$PNPM_HOME:$PWD/node_modules/.bin:$PATH"
            '';
          };
        });
    };
}
