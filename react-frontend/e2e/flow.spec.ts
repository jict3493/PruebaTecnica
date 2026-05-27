import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

// Definir __dirname en un entorno ES Module (ESM)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('UploadForm', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000'); // ajusta tu URL
    });

    test('sube un documento exitosamente', async ({ page }) => {
        // 1. Esperar que cargue el user (desaparece el loader)
        await expect(page.getByText('Sincronizando identidad del sistema...')).toBeHidden({ timeout: 5000 });

        // 2. Subir archivo directo al input oculto (sin abrir el file chooser)
        const filePath = path.join(__dirname, 'fixtures', 'test-document-0.pdf');
        await page.locator('input[type="file"]').setInputFiles(filePath, { force: true });

        // 3. Verificar que el nombre del archivo aparece en la UI
        await expect(page.getByText('test-document-0.pdf')).toBeVisible();

        // 4. Seleccionar tipo de documento
        await page.locator('select').nth(0).selectOption('tax_filing');

        // 5. Enviar
        await page.getByRole('button', { name: 'Subir Documento' }).click();

        // 6. Verificar que el form se limpió (archivo removido)
        await expect(page.getByText('Arrastra y suelta tu archivo aquí')).toBeVisible({ timeout: 10000 });
    });

    test('botón deshabilitado sin archivo', async ({ page }) => {
        await expect(page.getByText('Sincronizando identidad del sistema...')).toBeHidden({ timeout: 5000 });

        const submitBtn = page.getByRole('button', { name: 'Subir Documento' });
        await expect(submitBtn).toBeDisabled();
    });

    test('se puede quitar el archivo seleccionado', async ({ page }) => {
        await expect(page.getByText('Sincronizando identidad del sistema...')).toBeHidden({ timeout: 5000 });

        const filePath = path.join(__dirname, 'fixtures', 'test-document-1.pdf');
        await page.locator('input[type="file"]').setInputFiles(filePath, { force: true });

        await expect(page.getByText('test-document-1.pdf')).toBeVisible();

        // Click en el botón X para quitar el archivo
        await page.getByTitle('Quitar archivo').click();

        await expect(page.getByText('Arrastra y suelta tu archivo aquí')).toBeVisible();
    });

    test('drag and drop sube un archivo', async ({ page }) => {
        await expect(page.getByText('Sincronizando identidad del sistema...')).toBeHidden({ timeout: 5000 });

        const filePath = path.join(__dirname, 'fixtures', 'test-document-2.pdf');

        // Simular arrastrar y soltar un archivo
        const dataTransfer = await page.evaluateHandle(() => {
            const dt = new DataTransfer();
            const file = new File(['test pdf'], 'test-document-2.pdf', { type: 'application/pdf' });
            dt.items.add(file);
            return dt;
        });

        await page.dispatchEvent('text=Arrastra y suelta tu archivo aquí', 'drop', { dataTransfer });

        await expect(page.getByText('test-document-2.pdf')).toBeVisible();
    });
});