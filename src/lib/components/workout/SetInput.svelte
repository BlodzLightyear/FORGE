<script lang="ts">
	import type { ExerciseSet } from '$lib/types';

	interface PreviousSetData {
		weight?: number;
		reps?: number;
		rpe?: number;
	}

	interface Props {
		set: ExerciseSet;
		setNumber: number;
		onUpdate: (updates: Partial<ExerciseSet>) => void;
		onDelete?: () => void;
		showRPE?: boolean;
		previousSet?: PreviousSetData;
		class?: string;
	}

	let {
		set,
		setNumber,
		onUpdate,
		onDelete,
		showRPE = false,
		previousSet,
		class: className = ''
	}: Props = $props();

	const handleComplete = () => {
		onUpdate({ completed: !set.completed });
	};

	// Create placeholder text from previous workout
	const weightPlaceholder = $derived(previousSet?.weight ? String(previousSet.weight) : '0');
	const repsPlaceholder = $derived(previousSet?.reps ? String(previousSet.reps) : '0');
	const rpePlaceholder = $derived(previousSet?.rpe ? String(previousSet.rpe) : '0');
</script>

<div
	class="rounded-xl transition-all duration-300 shadow-md {set.completed
		? 'bg-success/20 opacity-70'
		: 'bg-base-300'} {className}"
>
	<!-- Header con número de set y botón eliminar -->
	<div class="flex items-center justify-between px-4 pt-3 pb-2">
		<div class="flex items-center gap-2">
			<div class="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-content font-bold text-sm shadow-md">
				{setNumber}
			</div>
			<span class="text-sm font-bold text-base-content/70">Set {setNumber}</span>
		</div>
		{#if onDelete}
			<button
				onclick={onDelete}
				class="btn btn-error btn-xs btn-circle tap-highlight-none"
				title="Eliminar set"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-4 w-4"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M6 18L18 6M6 6l12 12"
					/>
				</svg>
			</button>
		{/if}
	</div>

	<!-- Inputs principales -->
	<div class="px-4 pb-3">
		<div class="grid grid-cols-2 gap-3 mb-3">
			<!-- Weight Input -->
			<div class="form-control">
				<label for="weight-{setNumber}" class="label pb-1 pt-0">
					<span class="label-text text-xs font-bold">Peso (kg)</span>
					{#if previousSet?.weight}
						<span class="label-text-alt text-xs text-primary/70">Anterior: {previousSet.weight}</span>
					{/if}
				</label>
				<input
					id="weight-{setNumber}"
					type="number"
					inputmode="decimal"
					placeholder={weightPlaceholder}
					value={set.weight || ''}
					oninput={(e) => onUpdate({ weight: parseFloat(e.currentTarget.value) || undefined })}
					class="input input-bordered input-lg w-full bg-base-100 text-xl font-bold text-center {previousSet?.weight && !set.weight ? 'placeholder:text-primary/50' : ''}"
					disabled={set.completed}
				/>
			</div>

			<!-- Reps Input -->
			<div class="form-control">
				<label for="reps-{setNumber}" class="label pb-1 pt-0">
					<span class="label-text text-xs font-bold">Reps</span>
					{#if previousSet?.reps}
						<span class="label-text-alt text-xs text-primary/70">Anterior: {previousSet.reps}</span>
					{/if}
				</label>
				<input
					id="reps-{setNumber}"
					type="number"
					inputmode="numeric"
					placeholder={repsPlaceholder}
					value={set.reps || ''}
					oninput={(e) => onUpdate({ reps: parseInt(e.currentTarget.value) || undefined })}
					class="input input-bordered input-lg w-full bg-base-100 text-xl font-bold text-center {previousSet?.reps && !set.reps ? 'placeholder:text-primary/50' : ''}"
					disabled={set.completed}
				/>
			</div>
		</div>

		<!-- Fila inferior: RPE + Checkbox -->
		<div class="flex items-end gap-3">
			{#if showRPE}
				<div class="form-control flex-1">
					<label for="rpe-{setNumber}" class="label pb-1 pt-0">
						<span class="label-text text-xs font-bold">RPE (1-10)</span>
						{#if previousSet?.rpe}
							<span class="label-text-alt text-xs text-primary/70">Ant: {previousSet.rpe}</span>
						{/if}
					</label>
					<input
						id="rpe-{setNumber}"
						type="number"
						inputmode="numeric"
						min="1"
						max="10"
						placeholder={rpePlaceholder}
						value={set.rpe || ''}
						oninput={(e) => {
							const val = parseInt(e.currentTarget.value);
							if (val >= 1 && val <= 10) {
								onUpdate({ rpe: val });
							}
						}}
						class="input input-bordered input-md w-full bg-base-100 text-lg font-bold text-center"
						disabled={set.completed}
					/>
				</div>
			{/if}

			<!-- Complete Checkbox -->
			<div class="form-control">
				<label class="label pb-1 pt-0">
					<span class="label-text text-xs font-bold">Completado</span>
				</label>
				<label class="cursor-pointer flex items-center justify-center h-12 px-4 bg-base-100 rounded-lg border-2 {set.completed ? 'border-success bg-success/10' : 'border-base-300'} transition-all">
					<input
						type="checkbox"
						checked={set.completed}
						onchange={handleComplete}
						class="checkbox checkbox-success checkbox-lg"
					/>
				</label>
			</div>
		</div>
	</div>
</div>
