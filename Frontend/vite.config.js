import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        host: 'localhost',
        port: 5173,
        hmr: {
            host: 'localhost',
        },
        fs: {
            allow: ['..'], // permit backend paths
        },
    },
    resolve: {
        alias: {
            // Match Laravel's expected paths
            resources: path.resolve(__dirname, '../backend/resources'),
            '@': path.resolve(__dirname, '../backend/resources/js'),
            // Ensure deps resolve from this workspace
            '@inertiajs/react': path.resolve(__dirname, 'node_modules/@inertiajs/react'),
            'laravel-vite-plugin/inertia-helpers': path.resolve(
                __dirname,
                'node_modules/laravel-vite-plugin/inertia-helpers',
            ),
            axios: path.resolve(__dirname, 'node_modules/axios'),
            'lucide-react': path.resolve(__dirname, 'node_modules/lucide-react'),
            '@headlessui/react': path.resolve(__dirname, 'node_modules/@headlessui/react'),
        },
    },
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            publicDirectory: '../backend/public',
            buildDirectory: 'build',
            hotFile: '../backend/storage/framework/vite.hot',
            refresh: true,
        }),
        react(),
    ],
    build: {
        manifest: true,
        outDir: '../backend/public/build',
        rollupOptions: {
            input: {
                'resources/js/app.jsx': path.resolve(__dirname, '../backend/resources/js/app.jsx'),
            },
        },
    },
});
