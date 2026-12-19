// Snapdust serves its bundled studio to the local browser only.
package main

import (
	"crypto/rand"
	"embed"
	"fmt"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"runtime"
	"sync/atomic"
	"time"
)

//go:embed web
var assets embed.FS

func main() {
	l, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		log.Fatal(err)
	}
	addr := l.Addr().String()
	token := make([]byte, 16)
	if _, err = rand.Read(token); err != nil {
		log.Fatal(err)
	}
	prefix := fmt.Sprintf("/%x/", token)
	url := "http://" + addr + prefix
	root, _ := fs.Sub(assets, "web")
	files := http.StripPrefix(prefix, http.FileServer(http.FS(root)))
	var last atomic.Int64
	last.Store(time.Now().Unix())
	mux := http.NewServeMux()
	mux.HandleFunc(prefix, func(w http.ResponseWriter, r *http.Request) {
		if r.Host != addr {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; media-src 'self' blob:; object-src 'none'; frame-ancestors 'none'")
		if r.URL.Path == prefix+"alive" {
			last.Store(time.Now().Unix())
			w.WriteHeader(204)
			return
		}
		files.ServeHTTP(w, r)
	})
	fmt.Println(url)
	if os.Getenv("SNAPDUST_NO_OPEN") == "" {
		var cmd *exec.Cmd
		switch runtime.GOOS {
		case "darwin":
			cmd = exec.Command("open", url)
		case "windows":
			cmd = exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", url)
		default:
			cmd = exec.Command("xdg-open", url)
		}
		if err := cmd.Start(); err != nil {
			log.Print(err)
		} else {
			go cmd.Wait()
		}
	}
	go func() {
		for range time.Tick(20 * time.Second) {
			if time.Now().Unix()-last.Load() > 180 {
				l.Close()
				return
			}
		}
	}()
	server := http.Server{Handler: mux, ReadHeaderTimeout: 5 * time.Second}
	server.Serve(l)
}
