import { useId, useState } from 'react'
import {
  CmButton, CmCodeBlock, CmFileUpload, CmFormActions, CmInput, CmRichTextEditor,
  CmSignaturePad, CmSlider, useCmToast,
} from '@cosmemilton/ui/client'
import { CmBox, CmForm, CmNativeSelect, CmStack, CmText } from '@cosmemilton/ui/server'
import type { ComponentExample } from '../types'

function ContactForm({ detailed = false }: { detailed?: boolean }) {
  const { toast } = useCmToast()
  return <CmForm surface="plain" layout={detailed ? 'grid' : 'stack'} columns={{ base: 1, md: 2 }}
    onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const company = String(data.get('company')).trim()
      const area = data.get('area')
      toast(area ? `${company} · ${area}` : company, { title: 'Contato de exemplo registrado', tone: 'success' })
    }}
    actions={<CmButton type="submit">Registrar contato</CmButton>}>
    <CmInput name="company" label="Empresa" required />
    {detailed && <CmNativeSelect name="area" label="Relacionamento" options={[
      { value: 'Comercial', label: 'Comercial' }, { value: 'Pós-venda', label: 'Pós-venda' },
    ]} />}
  </CmForm>
}

function EditReference({ requireChanges = false }: { requireChanges?: boolean }) {
  const { toast } = useCmToast()
  const formId = useId()
  const [saved, setSaved] = useState('PED-1024')
  const [draft, setDraft] = useState(saved)
  return <CmStack gap="sm">
    <CmForm id={formId} surface="plain" onSubmit={event => {
      event.preventDefault()
      setSaved(draft.trim())
      setDraft(draft.trim())
      toast('Referência atualizada na demonstração.', { tone: 'success' })
    }}>
      <CmInput required label="Referência" value={draft} onChange={event => setDraft(event.target.value)} />
    </CmForm>
    <CmFormActions formId={formId} cancelLabel="Restaurar" submitLabel="Salvar referência"
      submitDisabled={!draft.trim() || (requireChanges && draft.trim() === saved)}
      onCancel={() => {
        setDraft(saved)
        toast('Última referência salva restaurada.', { tone: 'info' })
      }} />
  </CmStack>
}

function AttachReceipts() {
  const [files, setFiles] = useState<File[]>([])
  const { toast } = useCmToast()
  return <CmStack gap="sm">
    <CmFileUpload label="Anexar comprovantes" hint="Até três PDFs de 2 MB cada"
      accept=".pdf" multiple maxFiles={3} maxSize={2 * 1024 * 1024}
      value={files} onChange={setFiles}
      onReject={rejected => {
        const reasons = { type: 'tipo de arquivo', size: 'tamanho', count: 'quantidade' }
        toast(rejected.map(({ file, reason }) => `${file.name} (${reasons[reason]})`).join(', '),
          { title: 'Arquivos fora dos limites', tone: 'warning' })
      }} />
    <CmText size="sm">{files.length} de 3 comprovantes selecionados</CmText>
  </CmStack>
}

function SignaturePreview() {
  const [image, setImage] = useState<string | null>(null)
  return <CmStack gap="sm">
    <CmSignaturePad ariaLabel="Assinar o comprovante" height={144} onChange={setImage} clearLabel="Limpar assinatura" />
    {image && <CmBox as="img" src={image} alt="Assinatura capturada para o comprovante" maxWidth="100%" />}
  </CmStack>
}

function RichTemplate() {
  const [html, setHtml] = useState('<p>Previsão de entrega em cinco dias úteis.</p>')
  return <CmStack gap="sm">
    <CmRichTextEditor ariaLabel="Modelo de proposta" value={html} onChange={setHtml}
      toolbar={['bold', 'italic', 'separator', 'bulletList', 'clear']} />
    <CmCodeBlock language="html" code={html} />
  </CmStack>
}

export const workflows: Record<string, ComponentExample> = {
  CmForm: {
    sections: [
      { title: 'Cadastro de empresa', demo: ContactForm },
      {
        title: 'Cadastro em colunas com área de relacionamento',
        description: 'Organize os campos em colunas responsivas e leia seus valores pelo envio do formulário.',
        demo: () => <ContactForm detailed />,
      },
    ],
  },
  CmFormActions: {
    sections: [
      { title: 'Salvar ou cancelar uma edição', demo: EditReference },
      {
        title: 'Envio habilitado após alteração',
        description: 'Conecte ações externas ao formulário e libere o envio apenas quando houver alterações.',
        demo: () => <EditReference requireChanges />,
      },
    ],
  },
  CmFileUpload: {
    sections: [
      { title: 'Seleção de arquivo', demo: () => <CmFileUpload label="Selecionar arquivo" /> },
      {
        title: 'Comprovantes com limites de tipo e tamanho',
        description: 'Controle a lista e identifique rejeições por extensão, tamanho ou quantidade.',
        demo: AttachReceipts,
      },
    ],
  },
  CmSignaturePad: {
    sections: [
      {
        title: 'Assinatura à mão livre',
        demo: () => <CmSignaturePad height={144} ariaLabel="Desenhar assinatura" />,
      },
      {
        title: 'Prévia da assinatura no comprovante',
        description: 'Veja a imagem que será incluída no comprovante e experimente limpar o desenho.',
        demo: SignaturePreview,
      },
    ],
  },
  CmRichTextEditor: {
    sections: [
      {
        title: 'Anotações com formatação',
        demo: () => <CmRichTextEditor ariaLabel="Anotações" toolbar={['bold', 'italic', 'bulletList']} placeholder="Escreva uma anotação" />,
      },
      {
        title: 'Modelo de proposta com prévia do HTML',
        description: 'Edite o texto da proposta e inspecione o HTML produzido pela barra de ferramentas.',
        demo: RichTemplate,
      },
    ],
  },
  CmSlider: {
    sections: [
      { title: 'Ajuste de volume', demo: () => <CmSlider label="Volume" defaultValue={40} /> },
      {
        title: 'Desconto em intervalos de cinco pontos',
        description: 'Defina intervalos de cinco pontos, marque referências e formate o desconto em porcentagem.',
        demo: () => <CmSlider label="Desconto comercial" defaultValue={10} min={0} max={30} step={5}
        marks={[0, 10, 20, 30]} showValue valueFormat={value => `${value}%`} tone="success" />,
      },
    ],
  },
}
