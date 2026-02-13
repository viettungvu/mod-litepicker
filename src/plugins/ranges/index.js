import './style.css';

Litepicker.add('ranges', {
  init: function (picker) {
    const defaultOptions = {
      position: 'left',
      customRanges: {},
      customRangesLabels: ['Today', 'Yesterday', 'Last 7 Days', 'Last 30 Days', 'This Month', 'Last Month'],
      force: false,
      autoApply: picker.options.autoApply,
      displayRangeLabel: false,
    };
    picker.options.ranges = { ...defaultOptions, ...picker.options.ranges };

    picker.options.singleMode = false;

    const options = picker.options.ranges;

    const getRangeLabel = (start, end) => {
      const startTime = picker.DateTime(start).timestamp();
      const endTime = picker.DateTime(end).timestamp();
      for (const [label, values] of Object.entries(options.customRanges)) {
        const rangeStart = picker.DateTime(values[0]).timestamp();
        const rangeEnd = picker.DateTime(values[1]).timestamp();
        if (rangeStart === startTime && rangeEnd === endTime) {
          return label;
        }
      }
      return null;
    };

    const originalUpdateInput = picker.updateInput.bind(picker);
    picker.updateInput = () => {
      if (options.displayRangeLabel && picker.options.startDate && picker.options.endDate) {
        const label = getRangeLabel(picker.options.startDate, picker.options.endDate);
        if (label) {
          if (picker.options.element instanceof HTMLInputElement) {
            picker.options.element.value = label;
            if (picker.options.elementEnd instanceof HTMLInputElement) {
              picker.options.elementEnd.value = '';
            }
          }
          return;
        }
      }
      originalUpdateInput();
    };

    if (!Object.keys(options.customRanges).length) {
      const date = picker.DateTime();

      const thisMonth = (date) => {
        const d1 = date.clone();
        d1.setDate(1);
        const d2 = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        return [d1, d2];
      };

      const lastMonth = (date) => {
        const d1 = date.clone();
        d1.setDate(1);
        d1.setMonth(date.getMonth() - 1);
        const d2 = new Date(date.getFullYear(), date.getMonth(), 0);

        return [d1, d2];
      };

      options.customRanges = {
        [options.customRangesLabels[0]]: [date.clone(), date.clone()],
        [options.customRangesLabels[1]]: [date.clone().subtract(1, 'day'), date.clone().subtract(1, 'day')],
        [options.customRangesLabels[2]]: [date.clone().subtract(6, 'day'), date],
        [options.customRangesLabels[3]]: [date.clone().subtract(29, 'day'), date],
        [options.customRangesLabels[4]]: thisMonth(date),
        [options.customRangesLabels[5]]: lastMonth(date),
      };
    }

    picker.on('render', (ui) => {
      const block = document.createElement('div');
      block.className = 'container__predefined-ranges';
      picker.ui.dataset.rangesPosition = options.position;

      Object.keys(options.customRanges).forEach((itemKey) => {
        const values = options.customRanges[itemKey];

        const item = document.createElement('button');
        item.innerText = itemKey;
        item.tabIndex = ui.dataset.plugins.indexOf('keyboardnav') >= 0 ? 1 : -1;
        item.dataset.start = picker.DateTime(values[0]).timestamp();
        item.dataset.end = picker.DateTime(values[1]).timestamp();
        item.addEventListener('click', (e) => {
          const el = e.target;

          if (el) {
            const startDate = picker.DateTime(Number(el.dataset.start));
            const endEnd = picker.DateTime(Number(el.dataset.end));

            const emitData = {
              label: itemKey,
              values: {
                start: startDate,
                end: endEnd,
              }
            };

            if (options.autoApply) {
              picker.setDateRange(
                startDate,
                endEnd,
                options.force
              );

              picker.emit('ranges.selected', emitData);

              picker.hide();
            } else {
              picker.datePicked = [
                startDate,
                endEnd,
              ];

              picker.emit('ranges.preselect', emitData);
            }

            if (picker.options.inlineMode || !options.autoApply) {
              picker.gotoDate(startDate);
            }
          }
        });

        block.appendChild(item);
      });

      ui.querySelector('.container__main').prepend(block);
    });
  }
})
