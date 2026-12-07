import { PageContainer } from "../../components/templates/PageContainer";
import { PageHeader } from "../../components/organisms/PageHeader/PageHeader";
import { Button } from "../../components/atoms/Button/Button";
import { Select } from "../../components/atoms/Select/Select";
import { Input } from "../../components/atoms/Input/Input";
import { FormField } from "../../components/molecules/FormField";
import { InputFile } from "../../components/atoms/InputFile/InputFile";
import { useVerificacion } from "../account/hooks/useVerificacion";

export function Verificacion() {
  const {
    tipoPerfil,
    formData,
    loading,
    error,
    solicitudPendiente,
    yaVerificado,
    comprobandoEstado,
    handleTipoPerfilChange,
    handleFileChange,
    handleInfoAdicionalChange,
    handleSubmit,
    handleVolverAlPerfil,
  } = useVerificacion();

  return (
    <PageContainer>
      <div className="space-y-6 font-merriweather text-eventos-body-text w-full p-0">
        <PageHeader
          title="Verificación de identidad"
          description="Tu verificación se actualiza cada 3 meses y es necesaria para reservar boletos o solicitar eventos. Selecciona tu tipo de perfil y adjunta tu comprobante en formato PDF, JPG, JPEG o PNG (máx. 5 MB) para acreditar tu cuenta."
          back={{ to: "/perfil", label: "Volver al perfil" }}
        />

        {error && (
          <div className="bg-eventos-primary-light/60 border border-eventos-error/40 text-eventos-error p-3 rounded-lg text-sm w-full font-merriweather">
            {error}
          </div>
        )}

        {comprobandoEstado ? (
          <div className="bg-eventos-surface rounded-lg border border-eventos-panel-border shadow-sm p-8 max-w-4xl mx-auto text-center text-eventos-muted-text">
            Comprobando estado de verificación...
          </div>
        ) : yaVerificado ? (
          <div className="bg-eventos-surface rounded-lg border border-eventos-success/50 shadow-sm p-8 max-w-4xl mx-auto space-y-4">
            <div className="bg-green-50 border border-eventos-success/40 p-5 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-semibold text-eventos-success text-base">
                  Cuenta verificada
                </p>
                <p className="text-sm text-eventos-body-text">
                  Tu verificación de identidad se encuentra vigente. No necesitas enviar una nueva solicitud en este momento.
                </p>
              </div>
              <span className="inline-flex items-center justify-center rounded-md bg-eventos-success px-4 py-1 text-xs sm:text-[14px] font-semibold text-eventos-on-primary shadow-sm shrink-0">
                Verificado
              </span>
            </div>
            <div className="pt-2">
              <Button
                text="Volver al perfil"
                type="button"
                onClick={handleVolverAlPerfil}
                className="px-6 py-2.5 rounded-md text-sm shadow transition-colors"
              />
            </div>
          </div>
        ) : solicitudPendiente ? (
          <div className="bg-eventos-surface rounded-lg border border-white shadow-sm p-8 max-w-4xl mx-auto space-y-4">
            <div className="bg-yellow-50 border border-alerta-margen p-5 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-semibold text-eventos-primary text-base">
                  Solicitud en proceso de revisión
                </p>
                <p className="text-sm text-eventos-body-text">
                  Tu solicitud de verificación fue enviada exitosamente y actualmente se encuentra en revisión por parte de Subdirección. Te notificaremos por correo electrónico una vez que sea evaluada.
                </p>
              </div>
              <span className="inline-flex items-center justify-center rounded-md border border-alerta-margen bg-alerta-verificacion px-4 py-1 text-xs sm:text-[14px] font-semibold text-eventos-primary shrink-0">
                En revisión
              </span>
            </div>
            <div className="pt-2">
              <Button
                text="Volver al perfil"
                type="button"
                onClick={handleVolverAlPerfil}
                className="px-6 py-2.5 rounded-md text-sm shadow transition-colors"
              />
            </div>
          </div>
        ) : (
          <div className="bg-eventos-surface rounded-lg border border-eventos-panel-border shadow-sm p-6 sm:p-8 max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="rounded-xl border-2 border-eventos-primary/30 bg-eventos-primary-light p-4 sm:p-5 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-eventos-primary">
                  Paso 1 · Selecciona tu perfil
                </p>
                <FormField
                  label="Tipo de perfil"
                  htmlFor="tipoPerfil"
                  mensajeAyuda="Elige el perfil con el que deseas acreditarte para mostrar los requisitos de documentación."
                >
                  <Select
                    id="tipoPerfil"
                    value={tipoPerfil}
                    onChange={handleTipoPerfilChange}
                    placeholder=""
                    options={[
                      { value: "Estudiante", label: "Estudiante" },
                      { value: "Externo", label: "Externo" },
                      { value: "Empresa", label: "Empresa" },
                      { value: "Profesor", label: "Profesor" },
                    ]}
                    className="w-full"
                  />
                </FormField>
              </div>

              <div className="border-t border-eventos-divider pt-4 space-y-4">
                <h2 className="text-lg font-bold text-eventos-ink font-merriweather">
                  Documentación
                </h2>
                <p className="text-[16px] text-eventos-body-text font-merriweather">
                  {tipoPerfil === "Estudiante" && "Sube tu número de boleta y tu credencial vigente del IPN en formato PDF, JPG, JPEG o PNG. Asegúrate de que los datos sean legibles."}
                  {tipoPerfil === "Externo" && "Adjunta una identificación oficial vigente (INE, pasaporte o cédula profesional) en formato PDF, JPG, JPEG o PNG para validar tu identidad."}
                  {tipoPerfil === "Empresa" && "Indica el nombre de la empresa o dependencia que representas y adjunta el acta constitutiva o comprobante en PDF, JPG, JPEG o PNG."}
                  {tipoPerfil === "Profesor" && "Sube tu número de empleado y tu credencial vigente del IPN en formato PDF, JPG, JPEG o PNG. Asegúrate de que los datos sean legibles."}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  {tipoPerfil === "Empresa" && (
                    <FormField label="Nombre de empresa o dependencia" htmlFor="infoAdicional">
                      <Input id="infoAdicional" type="text" placeholder="Indica el nombre de la empresa" value={formData.infoAdicional} onChange={handleInfoAdicionalChange}/>
                    </FormField>
                  )} 
                  
                  {tipoPerfil === "Profesor" && (
                    <FormField label="Número de empleado" htmlFor="infoAdicional">
                      <Input id="infoAdicional" type="text" placeholder="Ingresa tu número de empleado" value={formData.infoAdicional} onChange={handleInfoAdicionalChange}/>
                    </FormField>
                  )} 
                  
                  {tipoPerfil === "Estudiante" && (
                    <FormField label="Número de boleta" htmlFor="infoAdicional">
                      <Input id="infoAdicional" type="text" placeholder="Ingresa tu número de boleta" value={formData.infoAdicional} onChange={handleInfoAdicionalChange}/>
                    </FormField>
                  )}

                  <div className={tipoPerfil === "Externo" ? "md:col-span-2" : ""}>
                    <FormField
                      label={
                        tipoPerfil === "Empresa"
                          ? "Acta constitutiva o comprobante (PDF, JPG, PNG)"
                          : tipoPerfil === "Externo"
                          ? "Credencial o identificación vigente (PDF, JPG, PNG)"
                          : "Credencial Institucional (PDF, JPG, PNG)"
                      }
                      htmlFor="archivo"
                      mensajeAyuda="Formatos permitidos: .pdf, .jpg, .jpeg, .png (máx. 5 MB)."
                    >
                      <InputFile
                        id="archivo"
                        accept=".pdf,.jpg,.jpeg,.png"
                        placeholder="Sube tu archivo (PDF, JPG, JPEG o PNG)"
                        onChange={handleFileChange}
                      />
                    </FormField>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-secondary/30 bg-eventos-secondary-light/35 px-4 py-3 text-sm text-eventos-ink">
                Una vez que Subdirección evalúe tu solicitud, te enviaremos una notificación por <strong>correo electrónico</strong> indicándote si fue <strong>aprobada</strong> o <strong>rechazada</strong>.
              </div>

              <div className="pt-0">
                <Button type="submit" text="Enviar solicitud de verificación" loadingText="Enviando solicitud..." loading={loading} className="px-6 py-2.5 rounded-md text-sm transition-colors shadow"/>
              </div>
            </form>
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default Verificacion;